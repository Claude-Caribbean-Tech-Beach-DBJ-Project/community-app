// "My options": which programmes, grants and help could fit, and why. Pure functions, tested in tests/options.test.ts.
// Never decides anything: everything here is a "possible fit", and the lender decides.
import { itemStatus } from "./readiness";
import type { Answers, ChecklistItem, LoanReadyFile, Programme, ProgrammesContent, Question } from "./types";

/** Programmes that are never shown as a loan option themselves. */
export const GENERAL_ROUTE = "general_afi";
export const COLLATERAL_HELP = "cef";
const MAX_FITS = 3;

/** Checklist items that mean "get formal first" when they're not in place. */
export const FORMAL_ITEMS = ["registered", "business_account"];

export type OptionWords = {
  reasons: Record<string, string>;
  unanswered: string;
  or: string;
};

export type Fit = {
  programme: Programme;
  /** "Why it could fit" lines, one per matching rule. */
  reasons: string[];
  /** Rules the owner hasn't answered yet: to check with the lender. */
  toCheck: string[];
  /** The general route, shown so there's always somewhere to start. */
  general: boolean;
};

export type Options = {
  getFormal: ChecklistItem[];
  fits: Fit[];
  collateralHelp: Programme | null;
  grants: Fit[];
};

type Evaluation = { mismatch: boolean; matched: string[]; unanswered: string[] };

/** Compare a programme's rules with the owner's answers. */
export function evaluate(fits: Programme["fits"], answers: Answers): Evaluation {
  const matched: string[] = [];
  const unanswered: string[] = [];
  for (const [key, allowed] of Object.entries(fits ?? {})) {
    const answer = answers[key];
    if (answer === undefined) unanswered.push(key);
    else if (allowed.includes(answer)) matched.push(key);
    else return { mismatch: true, matched, unanswered };
  }
  return { mismatch: false, matched, unanswered };
}

/** "A, B or C" from answer ids, using the question's own labels. */
function listLabels(question: Question | undefined, ids: string[], or: string): string {
  const labels = ids.map((id) => question?.choices?.find((c) => c.id === id)?.label ?? id);
  if (labels.length <= 1) return labels.join("");
  return `${labels.slice(0, -1).join(", ")} ${or} ${labels[labels.length - 1]}`;
}

const fill = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (m, k: string) => v[k] ?? m);

function describe(p: Programme, ev: Evaluation, answers: Answers, questions: Question[], words: OptionWords, general: boolean): Fit {
  const q = (id: string) => questions.find((x) => x.id === id);
  const reasons = ev.matched.map((key) => {
    const question = q(key);
    const answer = answers[key];
    const answerLabel = question?.choices?.find((c) => c.id === answer)?.label ?? answer;
    const template = words.reasons[key] ?? "{allowed}: {answer}";
    return fill(template, { allowed: listLabels(question, p.fits[key], words.or), answer: answerLabel });
  });
  const toCheck = ev.unanswered.map((key) => fill(words.unanswered, { question: q(key)?.short ?? key }));
  return { programme: p, reasons, toCheck, general };
}

export function buildOptions(
  file: LoanReadyFile,
  content: ProgrammesContent,
  checklist: ChecklistItem[],
  questions: Question[],
  words: OptionWords,
): Options {
  const answers = file.answers;

  // 1. Get formal first: registration or a business account not in place.
  const getFormal = checklist.filter((item) => {
    if (!FORMAL_ITEMS.includes(item.id)) return false;
    const status = itemStatus(item, file.items[item.id], 0);
    return status === "not_yet" || status === "unanswered";
  });

  // 2. Loans: every rule must match (unanswered rules become "to check"); at least one rule must match.
  const candidates = content.programmes
    .map((p, order) => ({ p, order, ev: evaluate(p.fits, answers) }))
    .filter(({ p }) => p.id !== GENERAL_ROUTE && p.id !== COLLATERAL_HELP)
    .filter(({ ev }) => !ev.mismatch && ev.matched.length > 0)
    .sort((a, b) => b.ev.matched.length - a.ev.matched.length || a.order - b.order);

  const fits = candidates.slice(0, MAX_FITS).map(({ p, ev }) => describe(p, ev, answers, questions, words, false));
  const general = content.programmes.find((p) => p.id === GENERAL_ROUTE);
  if (general && fits.length < MAX_FITS) {
    fits.push(describe(general, evaluate(general.fits, answers), answers, questions, words, true));
  }

  // 3. Collateral help.
  const cef = content.programmes.find((p) => p.id === COLLATERAL_HELP) ?? null;
  const cefEv = cef ? evaluate(cef.fits, answers) : null;
  const collateralHelp = cef && cefEv && !cefEv.mismatch && cefEv.matched.length > 0 ? cef : null;

  // 4. Grants (open ones first).
  const grants = (content.grants ?? [])
    .map((g) => ({ g, ev: evaluate(g.fits, answers) }))
    .filter(({ ev }) => !ev.mismatch && ev.matched.length > 0)
    .sort((a, b) => Number(!!b.g.open) - Number(!!a.g.open))
    .map(({ g, ev }) => describe(g, ev, answers, questions, words, false));

  return { getFormal, fits, collateralHelp, grants };
}

/** Every programme id a person could pick as "the one I'll ask about". */
export function pickableIds(content: ProgrammesContent): string[] {
  return [...content.programmes, ...(content.grants ?? [])].map((p) => p.id);
}
