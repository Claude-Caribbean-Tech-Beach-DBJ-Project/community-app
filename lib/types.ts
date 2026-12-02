// Shapes of the content files and of a person's loan-ready file.
// Safe to import anywhere (no server-only code here).

/** Question id → chosen answer id, e.g. { sector: "agriculture" }. */
export type Answers = Record<string, string>;

/** Same format as a programme's `fits`: question id → allowed answer ids. */
export type Conditions = Record<string, string[]>;

export type Choice = { id: string; label: string; summary?: string };

export type Question = {
  id: string;
  ask: string;
  /** Label on the lender summary, e.g. "Parish". */
  short: string;
  help?: string;
  type?: "parish";
  choices?: Choice[];
};

export type QuestionsContent = { questions: Question[] };

export type ChecklistItem = {
  id: string;
  label: string;
  why: string;
  next: string;
  ai_readable?: boolean;
  /** false = never offer a photo (ID, TRN, tax letters). */
  photo_proof?: boolean;
  show_if?: Conditions;
  source?: string;
};

export type ChecklistGroup = { id: string; title: string; items: ChecklistItem[] };

export type ReadinessContent = {
  intro: string;
  answers: {
    have_proof: string;
    have_no_proof: string;
    not_yet: string;
    have_no_photo: string;
  };
  no_photo_note: string;
  labels: { documented: string; self_reported: string; not_yet: string };
  groups: ChecklistGroup[];
  coach: {
    start: string;
    groups: Record<string, { intro: string; done: string }>;
    not_yet_lead: string;
    finish: string;
  };
  next_steps_count: number;
  help_line: string;
};

/** What the person said about one checklist item. Proof files are stored separately. */
export type ItemChoice = "have" | "not_yet";

/** The person's file, as kept on their phone (photos live in their own store). */
export type LoanReadyFile = {
  answers: Answers;
  items: Record<string, ItemChoice>;
  /** Ids of short lessons they've marked done. */
  lessons?: string[];
};

export type ItemStatus = "documented" | "self_reported" | "not_yet" | "unanswered";
