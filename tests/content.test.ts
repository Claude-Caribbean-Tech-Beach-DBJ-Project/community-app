// Catches typos in content/ before they reach the live site.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { describe, expect, it } from "vitest";
import { parishes, questions, readiness, site } from "@/lib/content";

const contentDir = path.join(process.cwd(), "content");

function unique(ids: string[]) {
  return new Set(ids).size === ids.length;
}

describe("content files", () => {
  it("every YAML file in content/ can be read", () => {
    for (const file of readdirSync(contentDir).filter((f) => f.endsWith(".yaml"))) {
      expect(() => parse(readFileSync(path.join(contentDir, file), "utf-8")), file).not.toThrow();
    }
  });

  it("site.yaml has the home page and the community-project note", () => {
    expect(site.home.headline).toBeTruthy();
    expect(site.disclaimer).toMatch(/community project/i);
  });

  it("every question has wording, and every choice has an id and a label", () => {
    expect(unique(questions.questions.map((q) => q.id))).toBe(true);
    for (const q of questions.questions) {
      expect(q.ask, q.id).toBeTruthy();
      if (q.type === "parish") continue;
      expect(q.choices?.length, q.id).toBeGreaterThan(1);
      for (const c of q.choices ?? []) {
        expect(c.id, `${q.id} choice`).not.toBeUndefined();
        expect(c.label, `${q.id}.${c.id}`).toBeTruthy();
      }
      // Choice ids must be text: YAML turns bare yes/no into true/false.
      for (const c of q.choices ?? []) expect(typeof c.id, `${q.id}.${String(c.id)}`).toBe("string");
    }
  });

  it("there are 14 parishes", () => {
    expect(parishes).toHaveLength(14);
  });

  it("every checklist item has a label, why and next step, with unique ids", () => {
    const items = readiness.groups.flatMap((g) => g.items);
    expect(unique(items.map((i) => i.id))).toBe(true);
    for (const item of items) {
      expect(item.label, item.id).toBeTruthy();
      expect(item.why, item.id).toBeTruthy();
      expect(item.next, item.id).toBeTruthy();
    }
  });

  it("every checklist group has coaching lines", () => {
    for (const group of readiness.groups) {
      expect(readiness.coach.groups[group.id]?.intro, group.id).toBeTruthy();
      expect(readiness.coach.groups[group.id]?.done, group.id).toBeTruthy();
    }
  });

  it("show_if only uses real question ids and answer ids", () => {
    const byId = Object.fromEntries(questions.questions.map((q) => [q.id, q]));
    for (const item of readiness.groups.flatMap((g) => g.items)) {
      for (const [qid, allowed] of Object.entries(item.show_if ?? {})) {
        expect(byId[qid], `${item.id}: question ${qid}`).toBeDefined();
        const choiceIds = (byId[qid].choices ?? []).map((c) => c.id);
        for (const a of allowed) expect(choiceIds, `${item.id}: ${qid}=${a}`).toContain(a);
      }
    }
  });
});
