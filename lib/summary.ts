// Builds the lender summary from the owner's file and the content. Pure, so it's tested.
import { canTakeProof, itemStatus, progress, visibleGroups, type Progress } from "./readiness";
import type { LoanReadyFile, Question, ReadinessContent, ItemStatus } from "./types";

export type ProofInfo = { itemId: string; name: string; isImage: boolean };

export type SummaryRow = {
  id: string;
  group: string;
  label: string;
  status: ItemStatus;
  statusLabel: string;
  /** No photo allowed for this item (ID, TRN, tax): the original is shown in person. */
  inPerson: boolean;
  proofs: ProofInfo[];
};

export type Summary = {
  business: { label: string; value: string }[];
  rows: SummaryRow[];
  progress: Progress;
};

/** The answers as "Parish: St. Elizabeth" pairs, in question order. Unanswered questions are left out. */
export function businessRows(questions: Question[], answers: LoanReadyFile["answers"]) {
  const rows: { label: string; value: string }[] = [];
  for (const q of questions) {
    const answer = answers[q.id];
    if (answer === undefined) continue;
    const choice = q.choices?.find((c) => c.id === answer);
    rows.push({ label: q.short, value: choice ? (choice.summary ?? choice.label) : answer });
  }
  return rows;
}

export function buildSummary(
  file: LoanReadyFile,
  questions: Question[],
  readiness: ReadinessContent,
  proofs: ProofInfo[],
): Summary {
  const groups = visibleGroups(readiness.groups, file.answers);
  const counts: Record<string, number> = {};
  for (const p of proofs) counts[p.itemId] = (counts[p.itemId] ?? 0) + 1;

  const rows: SummaryRow[] = groups.flatMap((group) =>
    group.items.map((item) => {
      const itemProofs = canTakeProof(item) ? proofs.filter((p) => p.itemId === item.id) : [];
      const status = itemStatus(item, file.items[item.id], itemProofs.length);
      return {
        id: item.id,
        group: group.title,
        label: item.label,
        status,
        // An unanswered item is shown to the lender as "Not yet": we never claim more than they said.
        statusLabel: readiness.labels[status === "unanswered" ? "not_yet" : status],
        inPerson: !canTakeProof(item) && file.items[item.id] === "have",
        proofs: status === "documented" ? itemProofs : [],
      };
    }),
  );

  return {
    business: businessRows(questions, file.answers),
    rows,
    progress: progress(groups.flatMap((g) => g.items), file, counts),
  };
}

/** A plain-text version for WhatsApp or a message. */
export function summaryText(
  summary: Summary,
  words: { title: string; subtitle: string; prepared: string; counts: string; footer: string },
  lessons: string[],
  lessonsTitle: string,
): string {
  const lines = [
    words.title.toUpperCase(),
    words.subtitle,
    words.prepared,
    "",
    ...summary.business.map((b) => `${b.label}: ${b.value}`),
    "",
    words.counts,
    ...summary.rows.map((r) => `- ${r.label}: ${r.statusLabel}`),
  ];
  if (lessons.length > 0) lines.push("", lessonsTitle, ...lessons.map((l) => `- ${l}`));
  lines.push("", words.footer);
  return lines.join("\n");
}
