import { describe, expect, it } from "vitest";
import { financialsContent } from "@/lib/content";
import {
  cashFlow,
  coachTotals,
  emptyFinancials,
  examplePayment,
  lowestPoint,
  money,
  normalMonth,
  ownsOwes,
  parseAmount,
  paymentCheck,
  VARIABLE_COST,
  type Financials,
} from "@/lib/financials";

const build = (f: Partial<Financials>): Financials => ({ ...emptyFinancials(), ...f });

describe("parseAmount", () => {
  it("reads amounts people actually type", () => {
    expect(parseAmount("J$12,500")).toBe(12500);
    expect(parseAmount("12 500")).toBe(12500);
    expect(parseAmount("$80000.50")).toBe(80000.5);
  });
  it("treats blank as not given, and rejects anything else", () => {
    expect(parseAmount("")).toBeUndefined();
    expect(parseAmount("-500")).toBeUndefined();
    expect(parseAmount("about 5k")).toBeUndefined();
  });
});

describe("SAMPLE hair salon: steady months", () => {
  const f = build({
    sales: { services: 180000, products: 20000 },
    costs: { [VARIABLE_COST]: 30000, rent: 40000, utilities: 10000 },
    ownerPay: 60000,
    cashNow: 50000,
  });

  it("adds up a normal month", () => {
    expect(normalMonth(f)).toEqual({
      sales: 200000,
      variableCosts: 30000,
      fixedCosts: 50000,
      costs: 80000,
      beforeOwner: 120000,
      ownerPay: 60000,
      loanPayments: 0,
      left: 60000,
    });
  });

  it("builds 12 equal months with a growing bank balance", () => {
    const months = cashFlow(f, 0);
    expect(months).toHaveLength(12);
    expect(months.every((m) => m.left === 60000)).toBe(true);
    expect(months[11].balance).toBe(50000 + 12 * 60000);
  });
});

describe("SAMPLE farmer: slow and harvest months", () => {
  const months = emptyFinancials().months;
  months[5] = "slow"; // Jun
  months[6] = "slow"; // Jul
  months[11] = "busy"; // Dec
  const f = build({
    sales: { crops: 100000 },
    costs: { [VARIABLE_COST]: 40000, transport: 15000 },
    ownerPay: 30000,
    months,
    slowSales: 20000,
    busySales: 250000,
    cashNow: 10000,
  });

  it("moves the variable cost with sales and keeps fixed costs the same", () => {
    const jun = cashFlow(f, 0)[5];
    // In 20,000; variable 40% of sales = 8,000; fixed 15,000; owner 30,000 → out 53,000
    expect(jun).toMatchObject({ kind: "slow", moneyIn: 20000, moneyOut: 53000, left: -33000 });
    const dec = cashFlow(f, 0)[11];
    expect(dec).toMatchObject({ kind: "busy", moneyIn: 250000, moneyOut: 145000, left: 105000 });
  });

  it("shows the slowest month honestly, below zero", () => {
    const check = paymentCheck(f, 0, 0);
    expect(check.afterSlowest).toBe(-33000);
    expect([5, 6]).toContain(check.slowestMonth);
  });

  it("starts the 12 months from the given month and keeps a running balance", () => {
    const fromJune = cashFlow(f, 5);
    expect(fromJune[0].month).toBe(5);
    expect(fromJune[0].balance).toBe(10000 - 33000);
    expect(fromJune[1].balance).toBe(10000 - 33000 - 33000);
  });

  it("counts today's cash as the lowest point when a busy month comes first", () => {
    // Starting in December (busy): the balance only rises from J$10,000 today.
    expect(lowestPoint(f, 11)).toEqual({ balance: 10000, month: null });
    // Starting in June (slow): the balance dips below today's cash.
    expect(lowestPoint(f, 5).month).not.toBeNull();
  });

  it("gives the coach rounded totals only", () => {
    const t = coachTotals(f, 0);
    expect(t).toMatchObject({ monthlySales: 100000, leftNormalMonth: 15000, leftSlowestMonth: -33000, cashNow: 10000 });
    expect(Object.values(t).every((v) => typeof v === "number")).toBe(true);
  });
});

describe("SAMPLE manufacturer with loans", () => {
  const f = build({
    sales: { products: 900000, orders: 300000 },
    costs: { [VARIABLE_COST]: 480000, wages: 250000, rent: 120000 },
    ownerPay: 150000,
    loanPayments: 60000,
    owns: { equipment: 4000000, stock: 600000 },
    owes: { loans: 1500000, suppliers: 200000 },
  });

  it("counts existing loan payments before what's left", () => {
    expect(normalMonth(f).left).toBe(1200000 - 850000 - 150000 - 60000);
  });

  it("adds up what it owns and owes", () => {
    expect(ownsOwes(f)).toEqual({ owns: 4600000, owes: 1700000, difference: 2900000 });
  });

  it("shows what a new payment would leave, without deciding anything", () => {
    const check = paymentCheck(f, 100000, 0);
    expect(check.afterNormal).toBe(40000);
    expect(check.afterSlowest).toBe(40000);
  });
});

describe("blanks are never invented", () => {
  it("an empty file is all zeros", () => {
    const f = emptyFinancials();
    expect(normalMonth(f).left).toBe(0);
    expect(cashFlow(f, 3).every((m) => m.moneyIn === 0 && m.balance === 0)).toBe(true);
  });

  it("a blank slow-month amount uses the normal month", () => {
    const months = emptyFinancials().months;
    months[0] = "slow";
    const f = build({ sales: { sales: 50000 }, months });
    expect(cashFlow(f, 0)[0].moneyIn).toBe(50000);
  });
});

describe("example payment calculator", () => {
  it("matches the worked example in the 'What a loan really costs' lesson", () => {
    expect(Math.round(examplePayment(1_000_000, 10, 5))).toBe(21247);
    expect(Math.round(examplePayment(1_000_000, 10, 3))).toBe(32267);
  });
  it("handles zero interest and bad input", () => {
    expect(examplePayment(120000, 0, 1)).toBe(10000);
    expect(examplePayment(0, 10, 5)).toBe(0);
  });
});

describe("money format and content", () => {
  it("formats amounts", () => {
    expect(money(1234567)).toBe("J$1,234,567");
    expect(money(-33000)).toBe("-J$33,000");
  });

  it("financials.yaml has lines, 12 months and the draft label", () => {
    expect(financialsContent.months).toHaveLength(12);
    expect(financialsContent.draft_label).toMatch(/draft/i);
    expect(financialsContent.sales_lines.default.length).toBeGreaterThan(0);
    const ids = financialsContent.cost_lines.map((l) => l.id);
    expect(ids).not.toContain(VARIABLE_COST);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
