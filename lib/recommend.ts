// Which short lessons and local help to suggest, based on what the owner still needs.
// Pure functions, tested in tests/recommend.test.ts.
import { itemStatus } from "./readiness";
import type { Answers, ChecklistItem, Lesson, LoanReadyFile, SupportProgramme } from "./types";

/**
 * Topics the owner needs help with, most important first:
 * topics of checklist items they don't have yet (in checklist order), then topics from their answers.
 */
export function neededTopics(
  items: ChecklistItem[],
  file: LoanReadyFile,
  proofCounts: Record<string, number>,
): string[] {
  const topics: string[] = [];
  const add = (t: string) => {
    if (!topics.includes(t)) topics.push(t);
  };
  for (const item of items) {
    const status = itemStatus(item, file.items[item.id], proofCounts[item.id] ?? 0);
    if (status === "not_yet" || status === "unanswered") item.topics?.forEach(add);
  }
  for (const t of topicsFromAnswers(file.answers)) add(t);
  return topics;
}

/** Topics that follow from the first questions, whatever the checklist says. */
export function topicsFromAnswers(answers: Answers): string[] {
  const topics: string[] = [];
  if (answers.hurricane === "badly" || answers.hurricane === "some") topics.push("hurricane_recovery");
  if (["no", "some", "unsure"].includes(answers.collateral)) topics.push("collateral");
  if (answers.sector === "agriculture") topics.push("farming");
  return topics;
}

/** Rank by the earliest needed topic each one covers; drop ones that cover none. */
function rankByTopics<T extends { topics: string[] }>(things: T[], topics: string[]): T[] {
  const score = (t: T) => {
    const positions = t.topics.map((x) => topics.indexOf(x)).filter((i) => i >= 0);
    return positions.length ? Math.min(...positions) : Infinity;
  };
  return things
    .map((t, i) => ({ t, s: score(t), i }))
    .filter((x) => x.s !== Infinity)
    .sort((a, b) => a.s - b.s || a.i - b.i)
    .map((x) => x.t);
}

export function recommendLessons(lessons: Lesson[], topics: string[], done: string[], limit = 3): Lesson[] {
  return rankByTopics(
    lessons.filter((l) => !done.includes(l.id)),
    topics,
  ).slice(0, limit);
}

export function servesParish(p: SupportProgramme, parish: string | undefined): boolean {
  if (p.parishes === "all" || p.parishes === "unknown" || !parish) return true;
  return p.parishes.includes(parish);
}

export function recommendSupport(
  programmes: SupportProgramme[],
  topics: string[],
  parish: string | undefined,
  limit = 4,
): SupportProgramme[] {
  return rankByTopics(
    programmes.filter((p) => servesParish(p, parish)),
    topics,
  ).slice(0, limit);
}

/** The best lesson and local help for one checklist item (for "Learn how" / "Who can help" links). */
export function helpForItem(
  item: ChecklistItem,
  lessons: Lesson[],
  programmes: SupportProgramme[],
): { lesson: Lesson | null; support: SupportProgramme | null } {
  // Only a lesson written for this item: a near match by topic would send them to the wrong lesson.
  const lesson = lessons.find((l) => l.items.includes(item.id)) ?? null;
  const support = rankByTopics(programmes, item.topics ?? [])[0] ?? null;
  return { lesson, support };
}
