import { describe, expect, it } from "vitest";
import { readiness } from "@/lib/content";
import {
  fill,
  firstUnanswered,
  itemStatus,
  matchesConditions,
  nextSteps,
  progress,
  visibleItems,
} from "@/lib/readiness";
import type { ChecklistGroup, LoanReadyFile } from "@/lib/types";

// A small, fixed checklist so these rule tests don't change when content/ is edited.
const groups: ChecklistGroup[] = [
  {
    id: "business",
    title: "Business",
    items: [
      { id: "registered", label: "Registered", why: "", next: "" },
      { id: "trn", label: "TRN", why: "", next: "", photo_proof: false },
      { id: "rada", label: "RADA", why: "", next: "", show_if: { sector: ["agriculture"] } },
    ],
  },
  {
    id: "money",
    title: "Money",
    items: [
      { id: "records", label: "Records", why: "", next: "" },
      { id: "statements", label: "Statements", why: "", next: "" },
    ],
  },
];

describe("show_if", () => {
  it("shows farmer-only items to farmers", () => {
    const ids = visibleItems(groups, { sector: "agriculture" }).map((i) => i.id);
    expect(ids).toContain("rada");
  });

  it("hides them from everyone else, and when the question wasn't answered", () => {
    expect(visibleItems(groups, { sector: "services" }).map((i) => i.id)).not.toContain("rada");
    expect(visibleItems(groups, {}).map((i) => i.id)).not.toContain("rada");
  });

  it("treats a missing condition as always shown", () => {
    expect(matchesConditions(undefined, {})).toBe(true);
  });
});

describe("itemStatus (rule 3: honest about proof)", () => {
  const registered = groups[0].items[0];
  const trn = groups[0].items[1];

  it("is Documented only with a proof file", () => {
    expect(itemStatus(registered, "have", 1)).toBe("documented");
    expect(itemStatus(registered, "have", 0)).toBe("self_reported");
  });

  it("never marks a no-photo item Documented, even if a file somehow exists", () => {
    expect(itemStatus(trn, "have", 3)).toBe("self_reported");
  });

  it("a proof file doesn't count when they've said Not yet", () => {
    expect(itemStatus(registered, "not_yet", 1)).toBe("not_yet");
  });

  it("is unanswered until they choose", () => {
    expect(itemStatus(registered, undefined, 0)).toBe("unanswered");
  });
});

describe("progress and next steps", () => {
  const file: LoanReadyFile = {
    answers: { sector: "services" },
    items: { registered: "have", trn: "have", records: "not_yet" },
  };
  const items = visibleItems(groups, file.answers);

  it("counts ready and documented", () => {
    expect(progress(items, file, { registered: 1 })).toEqual({ ready: 2, documented: 1, total: 4 });
  });

  it("puts missing things first, then proof to add, and stops at the count", () => {
    const steps = nextSteps(items, file, {}, 3).map((s) => `${s.kind}:${s.item.id}`);
    expect(steps).toEqual(["get:records", "get:statements", "add_proof:registered"]);
  });

  it("never asks for a photo of a no-photo item", () => {
    const steps = nextSteps(items, file, {}, 10);
    expect(steps.find((s) => s.item.id === "trn")).toBeUndefined();
  });

  it("finds where to resume the walk-through", () => {
    expect(firstUnanswered(items, file)?.id).toBe("statements");
    const done: LoanReadyFile = {
      ...file,
      items: { ...file.items, statements: "have" },
    };
    expect(firstUnanswered(items, done)).toBeNull();
  });
});

describe("fill", () => {
  it("fills placeholders and leaves unknown ones alone", () => {
    expect(fill("{ready} of {total} ready, {x}", { ready: 7, total: 13 })).toBe("7 of 13 ready, {x}");
  });
});

// SAMPLE businesses against the real checklist in content/readiness.yaml.
// These check things that must always hold, so editing the wording won't break them.
describe("SAMPLE businesses on the real checklist", () => {
  const all = readiness.groups.flatMap((g) => g.items);
  const proofAll = Object.fromEntries(all.map((i) => [i.id, 1]));

  it("SAMPLE informal hair salon: nothing Documented, next steps are things to get", () => {
    const file: LoanReadyFile = {
      answers: { sector: "services", parish: "St. Catherine" },
      items: Object.fromEntries(all.map((i) => [i.id, "not_yet" as const])),
    };
    file.items.id = "have";
    const items = visibleItems(readiness.groups, file.answers);
    const p = progress(items, file, {});
    expect(p.documented).toBe(0);
    expect(p.ready).toBe(1);
    expect(items.map((i) => i.id)).not.toContain("rada");
    const steps = nextSteps(items, file, {}, readiness.next_steps_count);
    expect(steps).toHaveLength(readiness.next_steps_count);
    expect(steps.every((s) => s.kind === "get")).toBe(true);
  });

  it("SAMPLE hurricane-hit farmer: sees the RADA item", () => {
    const file: LoanReadyFile = {
      answers: { sector: "agriculture", hurricane: "badly", parish: "St. Elizabeth" },
      items: {},
    };
    const ids = visibleItems(readiness.groups, file.answers).map((i) => i.id);
    expect(ids).toContain("rada");
  });

  it("SAMPLE growing manufacturer: everything ready, and only items that allow photos are Documented", () => {
    const file: LoanReadyFile = {
      answers: { sector: "manufacturing", parish: "Kingston" },
      items: Object.fromEntries(all.map((i) => [i.id, "have" as const])),
    };
    const items = visibleItems(readiness.groups, file.answers);
    const p = progress(items, file, proofAll);
    const noPhoto = items.filter((i) => i.photo_proof === false).length;
    expect(p.ready).toBe(p.total);
    expect(p.documented).toBe(p.total - noPhoto);
    expect(nextSteps(items, file, proofAll, 3)).toEqual([]);
  });
});
