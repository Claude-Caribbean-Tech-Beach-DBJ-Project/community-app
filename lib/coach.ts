// The AI coach's request rules: what may be sent to Claude, and how it's cleaned first.
// Pure functions, tested in tests/coach.test.ts. No secrets or network here.
import { buildOptions, type OptionWords } from "./options";
import { visibleGroups } from "./readiness";
import type { ItemChoice, ProgrammesContent, Question, ReadinessContent } from "./types";

export const COACH_LIMITS = {
  /** Questions per visit (the browser enforces it too). */
  userMessages: 20,
  /** Longest message we accept, in characters. */
  messageChars: 800,
};

/** Markers the chat screen understands; the server sends one after (or instead of) the reply text. */
export const COACH_SIGNAL = { resting: "\u0000resting", declined: "\u0000declined", limit: "\u0000limit" } as const;

export type ChatMessage = { role: "user" | "assistant"; content: string };

/** What the phone sends about the owner: ids only, never free text. */
export type CoachProfile = {
  answers: Record<string, string>;
  items: Record<string, "have" | "not_yet">;
  /** Checklist item ids that have a proof file. */
  documented: string[];
  /** Lesson ids marked done. */
  lessons: string[];
  /** The programme id they picked as "the one I'll ask about". */
  option?: string;
  /** Draft financial totals (numbers only), if they've made them. See lib/financials.ts → coachTotals. */
  money?: Record<string, number>;
};

const MONEY_FIELDS: Record<string, string> = {
  monthlySales: "Money in, normal month",
  monthlyCosts: "Business costs, normal month",
  ownerPay: "Owner takes out each month",
  loanPayments: "Existing loan payments each month",
  leftNormalMonth: "Left in a normal month",
  leftSlowestMonth: "Left in the slowest month",
  lowestBankBalance: "Lowest bank balance, counting today and the next 12 months",
  cashNow: "Cash and bank today",
  owns: "Business owns (total)",
  owes: "Business owes (total)",
};

const REMOVED = "[removed]";
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/**
 * Take out obvious personal details before anything reaches the AI:
 * email addresses, TRN-like numbers (9 digits) and phone-like numbers (7+ digits).
 * Money amounts written with J$ or commas (J$1,000,000) are left alone.
 */
export function stripPersonal(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, REMOVED)
    .replace(/(?<![\w$])(?<!\d[,.])(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{3,4}(?![\w]|[,.]\d)/g, REMOVED)
    .replace(/(?<![\w$])(?<!\d[,.])\d{7,}(?![\w]|[,.]\d)/g, REMOVED);
}

export type CleanResult = { ok: true; messages: ChatMessage[] } | { ok: false; reason: "invalid" | "limit" };

/** Check the chat the phone sent: right shape, user first and last, within limits, personal details removed. */
export function cleanConversation(input: unknown): CleanResult {
  if (!Array.isArray(input) || input.length === 0) return { ok: false, reason: "invalid" };
  const messages: ChatMessage[] = [];
  for (const m of input) {
    if (!m || typeof m !== "object") return { ok: false, reason: "invalid" };
    const { role, content } = m as Record<string, unknown>;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return { ok: false, reason: "invalid" };
    const trimmed = content.trim().slice(0, role === "user" ? COACH_LIMITS.messageChars : 4000);
    if (!trimmed) return { ok: false, reason: "invalid" };
    messages.push({ role, content: role === "user" ? stripPersonal(trimmed) : trimmed });
  }
  if (messages[0].role !== "user" || messages[messages.length - 1].role !== "user") return { ok: false, reason: "invalid" };
  for (let i = 1; i < messages.length; i++) {
    if (messages[i].role === messages[i - 1].role) return { ok: false, reason: "invalid" };
  }
  if (messages.filter((m) => m.role === "user").length > COACH_LIMITS.userMessages) return { ok: false, reason: "limit" };
  return { ok: true, messages };
}

/**
 * Describe the owner for the coach, using only ids we know, turned into the app's own words.
 * Anything unknown is dropped, so nothing typed by a person can slip in here.
 */
export function ownerContext(
  profile: unknown,
  questions: Question[],
  readiness: ReadinessContent,
  lessonTitles: Record<string, string>,
): string {
  const p = (profile && typeof profile === "object" ? profile : {}) as Partial<CoachProfile>;
  const answers = p.answers && typeof p.answers === "object" ? p.answers : {};
  const items = p.items && typeof p.items === "object" ? p.items : {};
  const documented = new Set(Array.isArray(p.documented) ? p.documented : []);
  const lessons = Array.isArray(p.lessons) ? p.lessons : [];

  const knownAnswers: Record<string, string> = {};
  const lines: string[] = ["About this business owner (from their answers in the app):"];
  for (const q of questions) {
    const a = (answers as Record<string, unknown>)[q.id];
    if (typeof a !== "string") continue;
    const label = q.type === "parish" ? undefined : q.choices?.find((c) => c.id === a)?.label;
    const value = q.type === "parish" ? a : label;
    // A parish must be one we know; a choice must be a real choice.
    if (!value || (q.type === "parish" && !/^[A-Za-z. ]{4,20}$/.test(a))) continue;
    knownAnswers[q.id] = a;
    lines.push(`- ${q.short}: ${value}`);
  }
  if (lines.length === 1) lines.push("- They haven't answered the first questions yet.");

  lines.push("", "Their loan-ready checklist:");
  for (const group of visibleGroups(readiness.groups, knownAnswers)) {
    for (const item of group.items) {
      const choice = (items as Record<string, unknown>)[item.id];
      const status =
        choice === "have"
          ? documented.has(item.id) && item.photo_proof !== false
            ? readiness.labels.documented
            : readiness.labels.self_reported
          : choice === "not_yet"
            ? readiness.labels.not_yet
            : "Not answered yet";
      lines.push(`- ${item.label}: ${status}`);
    }
  }

  // Draft financials: known fields, finite numbers only, so no text can slip in.
  const money = p.money && typeof p.money === "object" ? (p.money as Record<string, unknown>) : null;
  if (money) {
    const rows: string[] = [];
    for (const [key, label] of Object.entries(MONEY_FIELDS)) {
      const v = money[key];
      if (typeof v === "number" && Number.isFinite(v) && Math.abs(v) < 1e12) {
        rows.push(`- ${label}: J$${Math.round(v).toLocaleString("en-US")}`);
      }
    }
    const m = money.slowestMonth;
    if (typeof m === "number" && Number.isInteger(m) && m >= 0 && m < 12) rows.push(`- Slowest month: ${MONTHS[m]}`);
    if (rows.length) {
      lines.push("", "Their DRAFT financials (typed by the owner, not verified; amounts in J$):", ...rows);
    }
  }

  const done = lessons.map((id) => (typeof id === "string" ? lessonTitles[id] : undefined)).filter(Boolean);
  lines.push("", `Short lessons done: ${done.length ? done.join("; ") : "none yet"}`);
  return lines.join("\n");
}

/** The owner's answers, keeping only real question ids and real answer ids (a parish must look like a parish). */
export function knownAnswers(profile: unknown, questions: Question[]): Record<string, string> {
  const p = (profile && typeof profile === "object" ? profile : {}) as Partial<CoachProfile>;
  const answers = (p.answers && typeof p.answers === "object" ? p.answers : {}) as Record<string, unknown>;
  const known: Record<string, string> = {};
  for (const q of questions) {
    const a = answers[q.id];
    if (typeof a !== "string") continue;
    const ok = q.type === "parish" ? /^[A-Za-z. ]{4,20}$/.test(a) : !!q.choices?.some((c) => c.id === a);
    if (ok) known[q.id] = a;
  }
  return known;
}

/**
 * What "My options" shows this owner, worked out on the server from their (checked) answers,
 * plus the option they picked. Only programme names from content can appear here.
 */
export function optionsContext(
  profile: unknown,
  questions: Question[],
  readiness: ReadinessContent,
  programmes: ProgrammesContent,
  words: OptionWords,
): string {
  const p = (profile && typeof profile === "object" ? profile : {}) as Partial<CoachProfile>;
  const rawItems = (p.items && typeof p.items === "object" ? p.items : {}) as Record<string, unknown>;
  const items: Record<string, ItemChoice> = {};
  for (const [id, v] of Object.entries(rawItems)) if (v === "have" || v === "not_yet") items[id] = v;

  const answers = knownAnswers(profile, questions);
  if (Object.keys(answers).length === 0) return "";
  const checklist = readiness.groups.flatMap((g) => g.items);
  const o = buildOptions({ answers, items }, programmes, checklist, questions, words);

  const lines = ["", "What the app's \"My options\" page shows them (possible fits, not approvals):"];
  if (o.getFormal.length) lines.push(`- First: get formal (${o.getFormal.map((i) => i.label).join("; ")})`);
  for (const f of o.fits) lines.push(`- Possible fit: ${f.programme.name}`);
  if (o.collateralHelp) lines.push(`- Collateral help: ${o.collateralHelp.name}`);
  for (const g of o.grants) lines.push(`- Grant: ${g.programme.name}${g.programme.open ? "" : " (closed for now)"}`);

  const all = [...programmes.programmes, ...(programmes.grants ?? [])];
  const chosen = typeof p.option === "string" ? all.find((x) => x.id === p.option) : undefined;
  if (chosen) lines.push(`The option they plan to ask the lender about: ${chosen.name}`);
  return lines.join("\n");
}
