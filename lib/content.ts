// Loads wording and facts from the content/ folder (server only).
// Edit the YAML files in content/ to change what the app says.
import { readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import type { QuestionsContent, ReadinessContent } from "./types";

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
    time: string;
    coming_soon: string;
  };
  disclaimer: string;
  privacy: string;
  how_it_works: { title: string; steps: string[]; tip: string; source: string };
  ui: UiWords;
  file: FileWords;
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
export const questions = loadYaml<QuestionsContent>("questions.yaml");
export const readiness = loadYaml<ReadinessContent>("readiness.yaml");
export const parishes = loadYaml<{ parishes: string[] }>("lenders.yaml").parishes;
