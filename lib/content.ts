// Loads wording and facts from the content/ folder (server only).
// Edit the YAML files in content/ to change what the app says.
import { readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";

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
    time: string;
    coming_soon: string;
  };
  disclaimer: string;
  privacy: string;
};

export const site = loadYaml<SiteContent>("site.yaml");
