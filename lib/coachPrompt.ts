// The coach's instructions: Ryan's plain-English rules plus every checked content file.
// Built once when the server starts. It's the same for everyone, so it's cached by the API.
import { readFileSync } from "node:fs";
import path from "node:path";

const read = (file: string) => readFileSync(path.join(process.cwd(), "content", file), "utf-8");

const CONTENT_FILES = [
  "programmes.yaml",
  "lenders.yaml",
  "readiness.yaml",
  "collateral.yaml",
  "lessons.yaml",
  "support.yaml",
  "site.yaml",
];

export const coachInstructions = [
  read("guide-rules.md"),
  "",
  "## Ground rules for using the content below",
  "- The content below is the only information you may use about programmes, lenders, amounts, rates, requirements, lessons and local help. Lines starting with # are notes for the team.",
  '- Items marked "status: draft" are not yet confirmed: say they should be confirmed with DBJ or the lender.',
  "- The DBJ contact is under dbj_contact in site.yaml. The app's own pages are called \"My loan-ready file\", \"Learn the basics\", \"Local help\" and \"My lender summary\".",
  "- This is a community project, not an official DBJ service. Never claim to speak for DBJ or any lender.",
  "- Reply in plain text (no Markdown headings or tables). Use short paragraphs, or a short list with dashes.",
  "",
  "# CHECKED CONTENT",
  ...CONTENT_FILES.map((f) => `\n<file name="${f}">\n${read(f)}\n</file>`),
].join("\n");
