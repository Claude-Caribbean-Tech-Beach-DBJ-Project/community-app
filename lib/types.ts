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
  topics?: string[];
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
  /** The programme id they picked as "the one I'll ask about" (My options). */
  option?: string;
  /** "My money": the owner's draft financials (see lib/financials.ts). */
  financials?: import("./financials").Financials;
};

export type ItemStatus = "documented" | "self_reported" | "not_yet" | "unanswered";

export type Lesson = {
  id: string;
  title: string;
  minutes: number;
  topics: string[];
  items: string[];
  body: string[];
  key_points: string[];
  check: { question: string; choices: Choice[]; answer: string; explain: string };
  watch?: string;
  sources: string[];
};

export type LessonsContent = { lessons: Lesson[] };

export type SupportProgramme = {
  id: string;
  name: string;
  helps_with: string;
  topics: string[];
  cost: string;
  website: string;
  phone?: string;
  parishes: "all" | "unknown" | string[];
  source: string;
  check?: string;
};

export type SupportContent = { topics: Record<string, string>; programmes: SupportProgramme[] };

type Line = { id: string; label: string };

export type FinancialsContent = {
  title: string;
  short_title: string;
  draft_label: string;
  card_text: string;
  card_start: string;
  card_continue: string;
  card_edit: string;
  not_given: string;
  currency: string;
  amount_placeholder: string;
  steps: {
    intro: { title: string; body: string[]; button: string };
    sales: { title: string; help: string };
    costs: { title: string; help: string };
    you: { title: string; help: string; owner_pay: string; loan_payments: string };
    seasons: {
      title: string;
      help: string;
      normal: string;
      slow: string;
      busy: string;
      slow_amount: string;
      busy_amount: string;
      same_hint: string;
    };
    cash: { title: string; help: string; label: string };
    owns: { title: string; help: string };
    owes: { title: string; help: string };
  };
  months: string[];
  sales_lines: Record<string, Line[]>;
  variable_cost: Record<string, string>;
  cost_lines: Line[];
  owns_lines: Line[];
  owes_lines: Line[];
  results: Record<string, string>;
};

export type Programme = {
  id: string;
  name: string;
  for: string;
  fits: Conditions;
  terms: string[];
  through?: string;
  lenders?: "any" | string[] | { type: string };
  ask_lender?: string[];
  check?: string;
  not_for?: string;
  example?: { rate: number; years: number };
  open?: boolean;
  closed_note?: string;
  source: string;
  last_checked: string;
  status?: string;
};

export type ProgrammesContent = { programmes: Programme[]; grants: Programme[] };

export type Lender = {
  id: string;
  name: string;
  type: string;
  parishes: "all" | "unknown" | string[];
  website?: string;
  phone?: string;
  programmes?: string[];
  source?: string;
  branches_source?: string;
  last_checked?: string;
  status?: string;
};

export type LendersContent = { parishes: string[]; types: Record<string, string>; lenders: Lender[] };
