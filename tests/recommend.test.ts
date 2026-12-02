import { describe, expect, it } from "vitest";
import { lessons, readiness, support } from "@/lib/content";
import { visibleItems } from "@/lib/readiness";
import { helpForItem, neededTopics, recommendLessons, recommendSupport } from "@/lib/recommend";
import type { LoanReadyFile } from "@/lib/types";

const all = readiness.groups.flatMap((g) => g.items);

describe("recommendations", () => {
  it("SAMPLE salon with no records: the records lesson and JBDC come first", () => {
    const file: LoanReadyFile = {
      answers: { sector: "services", parish: "St. Catherine", collateral: "no", hurricane: "no" },
      items: Object.fromEntries(all.map((i) => [i.id, "have" as const])),
    };
    file.items.records = "not_yet";
    const items = visibleItems(readiness.groups, file.answers);
    const topics = neededTopics(items, file, {});
    expect(topics[0]).toBe("records");
    expect(topics).toContain("collateral"); // from "no collateral"
    expect(recommendLessons(lessons.lessons, topics, [])[0].id).toBe("records");
    expect(recommendSupport(support.programmes, topics, "St. Catherine")[0].id).toBe("jbdc");
  });

  it("doesn't suggest lessons already done", () => {
    const recs = recommendLessons(lessons.lessons, ["records"], ["records"]);
    expect(recs.map((l) => l.id)).not.toContain("records");
  });

  it("SAMPLE hurricane-hit farmer gets hurricane and farming help", () => {
    const file: LoanReadyFile = {
      answers: { sector: "agriculture", hurricane: "badly", parish: "St. Elizabeth", collateral: "yes" },
      items: Object.fromEntries(all.map((i) => [i.id, "have" as const])),
    };
    const items = visibleItems(readiness.groups, file.answers);
    const topics = neededTopics(items, file, {});
    expect(topics).toEqual(expect.arrayContaining(["hurricane_recovery", "farming"]));
    const ids = recommendSupport(support.programmes, topics, "St. Elizabeth").map((p) => p.id);
    expect(ids).toEqual(expect.arrayContaining(["jbdc_hurricane", "rada"]));
  });

  it("has nothing to recommend when nothing is needed", () => {
    expect(recommendLessons(lessons.lessons, [], [])).toEqual([]);
    expect(recommendSupport(support.programmes, [], undefined)).toEqual([]);
  });

  it("finds a lesson and local help for the credit report item", () => {
    const credit = all.find((i) => i.id === "credit")!;
    const help = helpForItem(credit, lessons.lessons, support.programmes);
    expect(help.lesson?.id).toBe("credit_report");
    expect(["everydata", "crif", "boj_credit"]).toContain(help.support?.id);
  });
});

describe("lessons and local help content", () => {
  const topicIds = Object.keys(support.topics);
  const itemIds = all.map((i) => i.id);

  it("every lesson has a working check question and at least one source", () => {
    for (const l of lessons.lessons) {
      expect(l.check.choices.map((c) => c.id), l.id).toContain(l.check.answer);
      expect(l.sources.length, l.id).toBeGreaterThan(0);
      for (const t of l.topics) expect(topicIds, `${l.id}: ${t}`).toContain(t);
      for (const i of l.items) expect(itemIds, `${l.id}: ${i}`).toContain(i);
    }
  });

  it("every programme has a known topic, a website and a source", () => {
    for (const p of support.programmes) {
      expect(p.website, p.id).toMatch(/^https:\/\//);
      expect(p.source, p.id).toMatch(/^https:\/\//);
      for (const t of p.topics) expect(topicIds, `${p.id}: ${t}`).toContain(t);
    }
  });

  it("checklist item topics are all known topics", () => {
    for (const i of all) for (const t of i.topics ?? []) expect(topicIds, `${i.id}: ${t}`).toContain(t);
  });
});

describe("no misleading links", () => {
  it("doesn't send the licences item to an unrelated lesson or office", () => {
    const licences = all.find((i) => i.id === "licences")!;
    expect(helpForItem(licences, lessons.lessons, support.programmes)).toEqual({ lesson: null, support: null });
  });
});
