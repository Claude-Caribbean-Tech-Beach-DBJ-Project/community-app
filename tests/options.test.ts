import { describe, expect, it } from "vitest";
import { lenders, optionsWords, programmes, questions, readiness } from "@/lib/content";
import { groupByParish, lendersOf, programmesFor } from "@/lib/lenders";
import { buildOptions, evaluate, GENERAL_ROUTE } from "@/lib/options";
import type { Lender, LoanReadyFile, Programme } from "@/lib/types";

const checklist = readiness.groups.flatMap((g) => g.items);
const options = (file: LoanReadyFile) => buildOptions(file, programmes, checklist, questions.questions, optionsWords);
const ids = (fits: { programme: Programme }[]) => fits.map((f) => f.programme.id);

describe("SAMPLE informal hair salon", () => {
  const file: LoanReadyFile = {
    answers: { parish: "St. Catherine", sector: "services", stage: "under_1", revenue: "under_5m", purpose: "stock", hurricane: "no", amount: "under_1m", collateral: "no" },
    items: { registered: "not_yet", business_account: "not_yet" },
  };
  const o = options(file);

  it("shows 'get formal' first, for registration and a business account", () => {
    expect(o.getFormal.map((i) => i.id)).toEqual(["registered", "business_account"]);
  });
  it("offers microfinance and the general route, not ORBIT or M5", () => {
    expect(ids(o.fits)).toEqual(["microfinance_window", GENERAL_ROUTE]);
  });
  it("offers collateral help, and no hurricane grants", () => {
    expect(o.collateralHelp?.id).toBe("cef");
    expect(o.grants).toEqual([]);
  });
});

describe("SAMPLE hurricane-hit farmer", () => {
  const file: LoanReadyFile = {
    answers: { parish: "St. Elizabeth", sector: "agriculture", stage: "1_3", revenue: "under_5m", purpose: "equipment", hurricane: "badly", amount: "1m_5m", collateral: "some" },
    items: { registered: "have", business_account: "have" },
  };
  const o = options(file);

  it("doesn't ask them to get formal", () => {
    expect(o.getFormal).toEqual([]);
  });
  it("puts M5 first, with reasons from their own answers", () => {
    expect(ids(o.fits)[0]).toBe("m5_recovery");
    const m5 = o.fits[0];
    expect(m5.reasons).toHaveLength(2);
    expect(m5.reasons.join(" ")).toMatch(/Yes, badly disrupted/);
    expect(m5.reasons.join(" ")).toMatch(/Farming or fishing/);
  });
  it("offers collateral help and shows the FASST Biz grant (closed, with its limit)", () => {
    expect(o.collateralHelp?.id).toBe("cef");
    const fasst = o.grants.find((g) => g.programme.id === "miic_fasst_biz");
    expect(fasst?.programme.open).toBe(false);
    expect(fasst?.programme.check).toMatch(/J\$75 million/);
  });
});

describe("SAMPLE growing manufacturer", () => {
  const file: LoanReadyFile = {
    answers: { parish: "Kingston", sector: "manufacturing", stage: "over_3", revenue: "5m_50m", purpose: "equipment", hurricane: "no", amount: "5m_30m", collateral: "yes" },
    items: { registered: "have", business_account: "have" },
  };
  const o = options(file);

  it("puts ORBIT first with four reasons, and no collateral help (they have collateral)", () => {
    expect(ids(o.fits)[0]).toBe("orbit");
    expect(o.fits[0].reasons).toHaveLength(4);
    expect(o.collateralHelp).toBeNull();
  });
  it("leaves out microfinance (amount too large) and M5 (not hurricane-hit)", () => {
    expect(ids(o.fits)).not.toContain("microfinance_window");
    expect(ids(o.fits)).not.toContain("m5_recovery");
  });
});

describe("rules", () => {
  it("an unanswered rule is 'to check', never a match", () => {
    const ev = evaluate({ sector: ["manufacturing"], purpose: ["equipment"] }, { sector: "manufacturing" });
    expect(ev).toEqual({ mismatch: false, matched: ["sector"], unanswered: ["purpose"] });
    const o = options({ answers: { sector: "manufacturing" }, items: {} });
    const orbit = o.fits.find((f) => f.programme.id === "orbit");
    expect(orbit?.toCheck.length).toBeGreaterThan(0);
  });

  it("always offers the general route when there's room", () => {
    const o = options({ answers: { sector: "other" }, items: {} });
    expect(ids(o.fits)).toContain(GENERAL_ROUTE);
    expect(o.fits.find((f) => f.general)?.programme.id).toBe(GENERAL_ROUTE);
  });

  it("never promises anything", () => {
    const text = JSON.stringify(optionsWords).toLowerCase();
    expect(text).not.toMatch(/\bapproved\b(?!.*not an approval)|\beligible\b|\bqualify\b/);
    const o = options({
      answers: { sector: "agriculture", hurricane: "badly", revenue: "under_5m", amount: "under_1m", collateral: "no" },
      items: {},
    });
    const shown = JSON.stringify(o).toLowerCase();
    expect(shown).not.toMatch(/\beligible\b|\bqualify\b|you are approved/);
  });
});

describe("lenders", () => {
  const sample: Lender[] = [
    { id: "a", name: "A", type: "afi", parishes: "all" },
    { id: "b", name: "B", type: "mfi", parishes: ["St. Elizabeth", "Manchester"] },
    { id: "c", name: "C", type: "mfi", parishes: ["Kingston"] },
    { id: "d", name: "D", type: "credit_union", parishes: "unknown" },
  ];

  it("groups by the owner's parish, then islandwide, then 'check branches'", () => {
    const g = groupByParish(sample, "St. Elizabeth");
    expect(g.inParish.map((l) => l.id)).toEqual(["b"]);
    expect(g.islandwide.map((l) => l.id)).toEqual(["a"]);
    expect(g.checkBranches.map((l) => l.id)).toEqual(["d"]);
  });

  it("follows each programme's lender rule", () => {
    const orbit = programmes.programmes.find((p) => p.id === "orbit")!;
    expect(lendersOf(orbit, lenders.lenders).map((l) => l.id)).toEqual(["jn_bank", "jmmb", "ncb", "first_global"]);
    const micro = programmes.programmes.find((p) => p.id === "microfinance_window")!;
    expect(lendersOf(micro, lenders.lenders).every((l) => l.type === "mfi")).toBe(true);
    expect(programmesFor(lenders.lenders.find((l) => l.id === "ncb")!, programmes.programmes).map((p) => p.id)).toContain("orbit");
  });
});

describe("programmes and lenders content", () => {
  const byId = Object.fromEntries(questions.questions.map((q) => [q.id, q]));
  const all = [...programmes.programmes, ...programmes.grants];

  it("every rule uses real questions and answers", () => {
    for (const p of all) {
      for (const [qid, allowed] of Object.entries(p.fits ?? {})) {
        expect(byId[qid], `${p.id}: ${qid}`).toBeDefined();
        const choices = (byId[qid].choices ?? []).map((c) => c.id);
        for (const a of allowed) expect(choices, `${p.id}: ${qid}=${a}`).toContain(a);
      }
    }
  });

  it("every programme has a source and a last-checked date", () => {
    for (const p of all) {
      expect(p.source, p.id).toMatch(/^https:\/\//);
      expect(String(p.last_checked), p.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("every lender a programme names exists, and every lender has a known type and valid parishes", () => {
    const lenderIds = lenders.lenders.map((l) => l.id);
    for (const p of all) if (Array.isArray(p.lenders)) for (const id of p.lenders) expect(lenderIds, p.id).toContain(id);
    for (const l of lenders.lenders) {
      expect(Object.keys(lenders.types), l.id).toContain(l.type);
      if (Array.isArray(l.parishes)) for (const parish of l.parishes) expect(lenders.parishes, `${l.id}: ${parish}`).toContain(parish);
      else expect(["all", "unknown"], l.id).toContain(l.parishes);
    }
  });
});
