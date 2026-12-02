// Loads wording and facts from the content/ folder (server only).
// Edit the YAML files in content/ to change what the app says.
import { readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import type { FinancialsContent, LendersContent, LessonsContent, ProgrammesContent, QuestionsContent, ReadinessContent, SupportContent } from "./types";

function loadYaml<T>(file: string): T {
  const full = path.join(process.cwd(), "content", file);
  return parse(readFileSync(full, "utf-8")) as T;
}

export type SiteContent = {
  name: string;
  home: {
    headline: string;
    intro: string;
    start_button: string;
    continue_button: string;
    badge: string;
    features_title: string;
    features: { href: string; icon: "file" | "options" | "money" | "learn" | "coach"; title: string; text: string }[];
    time: string;
    coming_soon: string;
  };
  disclaimer: string;
  privacy: string;
  how_it_works: { title: string; steps: string[]; tip: string; source: string };
  ui: UiWords;
  file: FileWords;
  summary: SummaryWords;
  learn: LearnWords;
  help: HelpWords;
  coach: CoachWords;
  nav: { home: string; file: string; learn: string; coach: string };
  celebrate: Record<"proof" | "lesson" | "money" | "summary" | "section" | "option", string>;
  dbj_contact: { name: string; phone: string; email: string; website: string };
};

export type CoachWords = {
  title: string;
  intro: string;
  label: string;
  privacy: string;
  starters: string[];
  placeholder: string;
  send: string;
  thinking: string;
  limit_reached: string;
  resting: string;
  declined: string;
  dbj_line: string;
  open_button: string;
  start_over: string;
  not_saved: string;
  ask_about_button: string;
  ask_about: string;
  home_title: string;
  home_text: string;
  draft_ready: string;
};

export type LearnWords = {
  home_link: string;
  title: string;
  intro: string;
  recommended: string;
  all: string;
  minutes: string;
  done_badge: string;
  key_points: string;
  check_title: string;
  right: string;
  not_quite: string;
  mark_done: string;
  marked_done: string;
  watch: string;
  sources: string;
  back: string;
  learn_how: string;
  who_can_help: string;
};

export type HelpWords = {
  title: string;
  intro: string;
  recommended: string;
  all: string;
  cost: string;
  website: string;
  phone: string;
  source: string;
  check_first: string;
  filter_all: string;
  home_link: string;
};

export type SummaryWords = {
  open_button: string;
  title: string;
  subtitle: string;
  prepared_on: string;
  fill_in: string[];
  business_title: string;
  checklist_title: string;
  checklist_counts: string;
  col_item: string;
  col_status: string;
  original_in_person: string;
  proof_files: string;
  pdf_on_request: string;
  lessons_title: string;
  ask_title: string;
  ask_lender: string[];
  footer: string;
  include_photos: string;
  include_photos_help: string;
  photo_caption: string;
  print_button: string;
  print_help: string;
  share_button: string;
  copied: string;
  back: string;
  empty: string;
};

export type UiWords = {
  back: string;
  next: string;
  skip: string;
  begin: string;
  question_count: string;
  item_count: string;
  loading: string;
  storage_unavailable: string;
};

export type FileWords = {
  title: string;
  empty: string;
  start: string;
  progress: string;
  progress_help: string;
  next_steps_title: string;
  all_done: string;
  add_proof_step: string;
  continue_walkthrough: string;
  redo_walkthrough: string;
  see_file: string;
  edit_answers: string;
  group_progress: string;
  proof_add: string;
  proof_add_more: string;
  proof_remove: string;
  proof_pdf: string;
  proof_saving: string;
  proof_too_big: string;
  proof_failed: string;
  storage_note: string;
  start_over: string;
  start_over_confirm: string;
};

export const site = loadYaml<SiteContent>("site.yaml");
/** DBJ's phone and website, for "contact DBJ" lines. */
export const dbjContact = { phone: site.dbj_contact.phone, website: site.dbj_contact.website };

export const questions = loadYaml<QuestionsContent>("questions.yaml");
export const readiness = loadYaml<ReadinessContent>("readiness.yaml");
export const parishes = loadYaml<{ parishes: string[] }>("lenders.yaml").parishes;
export const lessons = loadYaml<LessonsContent>("lessons.yaml");
export const support = loadYaml<SupportContent>("support.yaml");
export const financialsContent = loadYaml<FinancialsContent>("financials.yaml");
export const programmes = loadYaml<ProgrammesContent>("programmes.yaml");
export const lenders = loadYaml<LendersContent>("lenders.yaml");
export const optionsWords = loadYaml<OptionsWords>("options.yaml");
export const collateral = loadYaml<CollateralContent>("collateral.yaml");

export type CollateralContent = {
  title: string;
  intro: string;
  guarantee: { name: string; what: string; how: string; source: string };
  movable: { what: string; examples: { id: string; label: string }[]; note: string; source: string };
};

/** Wording for "My options" (content/options.yaml). */
export type OptionsWords = {
  title: string;
  intro: string;
  empty: string;
  empty_button: string;
  possible_fit: string;
  general_route: string;
  why_title: string;
  terms_title: string;
  to_check_title: string;
  ask_title: string;
  not_for: string;
  through: string;
  source: string;
  last_checked: string;
  check_with_dbj: string;
  reasons: Record<string, string>;
  unanswered: string;
  or: string;
  get_formal: { title: string; text: string; button: string };
  collateral_help: { title: string; ask: string };
  grants_title: string;
  grant_closed: string;
  grant_open: string;
  lenders: {
    find: string;
    hide: string;
    parish_label: string;
    in_parish: string;
    islandwide: string;
    check_branches: string;
    none: string;
    website: string;
    phone: string;
    named_for: string;
    page_link: string;
  };
  choose: string;
  chosen: string;
  choose_other: string;
  try_payment: string;
  coach_question: string;
  file_card_title: string;
  file_card_text: string;
  file_card_button: string;
  lenders_page: { title: string; intro: string; type_all: string; parish_all: string };
  summary_title: string;
  summary_terms: string;
};

/** Lesson id → title (for the lender summary). */
export const lessonTitles: Record<string, string> = Object.fromEntries(
  lessons.lessons.map((l) => [l.id, l.title]),
);
