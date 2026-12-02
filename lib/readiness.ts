// The loan-ready rules: who sees which item, what counts as Documented, and what to do next.
// Pure functions only, so they can be tested with SAMPLE businesses (tests/readiness.test.ts).
import type {
  Answers,
  ChecklistGroup,
  ChecklistItem,
  Conditions,
  ItemChoice,
  ItemStatus,
  LoanReadyFile,
} from "./types";

/** True when every condition matches the person's answers. An unanswered question never matches. */
export function matchesConditions(conditions: Conditions | undefined, answers: Answers): boolean {
  if (!conditions) return true;
  return Object.entries(conditions).every(([questionId, allowed]) => {
    const answer = answers[questionId];
    return answer !== undefined && allowed.includes(answer);
  });
}

/** Can this item ever be Documented? (ID, TRN and tax letters can't: no photos of those.) */
export function canTakeProof(item: ChecklistItem): boolean {
  return item.photo_proof !== false;
}

/** The groups and items this person should see, in checklist order. Empty groups are dropped. */
export function visibleGroups(groups: ChecklistGroup[], answers: Answers): ChecklistGroup[] {
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => matchesConditions(item.show_if, answers)),
    }))
    .filter((group) => group.items.length > 0);
}

export function visibleItems(groups: ChecklistGroup[], answers: Answers): ChecklistItem[] {
  return visibleGroups(groups, answers).flatMap((group) => group.items);
}

/**
 * Rule 3 (honest about proof): Documented only when the person has said they have it
 * AND added a proof file, and only for items that allow proof. Everything else they have
 * is Self-reported.
 */
export function itemStatus(
  item: ChecklistItem,
  choice: ItemChoice | undefined,
  proofCount: number,
): ItemStatus {
  if (choice === undefined) return "unanswered";
  if (choice === "not_yet") return "not_yet";
  if (canTakeProof(item) && proofCount > 0) return "documented";
  return "self_reported";
}

export type Progress = { ready: number; documented: number; total: number };

export function progress(
  items: ChecklistItem[],
  file: LoanReadyFile,
  proofCounts: Record<string, number>,
): Progress {
  let ready = 0;
  let documented = 0;
  for (const item of items) {
    const status = itemStatus(item, file.items[item.id], proofCounts[item.id] ?? 0);
    if (status === "documented") documented++;
    if (status === "documented" || status === "self_reported") ready++;
  }
  return { ready, documented, total: items.length };
}

/** "get" = they don't have it yet; "add_proof" = they have it but could add a photo. */
export type NextStep = { item: ChecklistItem; kind: "get" | "add_proof" };

/**
 * The next steps, most important first:
 * 1. Things they don't have yet (Not yet or unanswered), in checklist order.
 * 2. Things they have but haven't proved, where a photo is allowed.
 */
export function nextSteps(
  items: ChecklistItem[],
  file: LoanReadyFile,
  proofCounts: Record<string, number>,
  count: number,
): NextStep[] {
  const get: NextStep[] = [];
  const addProof: NextStep[] = [];
  for (const item of items) {
    const status = itemStatus(item, file.items[item.id], proofCounts[item.id] ?? 0);
    if (status === "not_yet" || status === "unanswered") get.push({ item, kind: "get" });
    else if (status === "self_reported" && canTakeProof(item)) addProof.push({ item, kind: "add_proof" });
  }
  return [...get, ...addProof].slice(0, Math.max(0, count));
}

/** Where the walk-through should pick up: the first item they haven't answered, or null if done. */
export function firstUnanswered(items: ChecklistItem[], file: LoanReadyFile): ChecklistItem | null {
  return items.find((item) => file.items[item.id] === undefined) ?? null;
}

/** Fill {placeholders} in content wording, e.g. "{ready} of {total} ready". */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
