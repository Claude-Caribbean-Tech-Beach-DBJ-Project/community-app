// "My money": the math behind the owner's draft financials. Pure functions, tested in tests/financials.test.ts.
// The owner types every number; this only adds them up. Blanks count as zero and are never filled in.

export type MonthKind = "normal" | "slow" | "busy";

/** What the owner typed (kept on the phone inside their file). All amounts are J$ per month unless noted. */
export type Financials = {
  sales: Record<string, number>;
  /** Monthly costs by line id; "variable" is the cost that rises and falls with sales. */
  costs: Record<string, number>;
  ownerPay?: number;
  loanPayments?: number;
  /** 12 entries, January first. */
  months: MonthKind[];
  slowSales?: number;
  busySales?: number;
  cashNow?: number;
  /** Totals (not monthly). */
  owns: Record<string, number>;
  owes: Record<string, number>;
  /** A monthly loan payment the owner typed in to test. */
  payment?: number;
  done?: boolean;
};

export const VARIABLE_COST = "variable";

export const emptyFinancials = (): Financials => ({
  sales: {},
  costs: {},
  months: Array(12).fill("normal"),
  owns: {},
  owes: {},
});

/** "J$12,500" or "12 500" → 12500. Empty → undefined. Anything else that isn't a plain amount → undefined. */
export function parseAmount(text: string): number | undefined {
  const cleaned = text.replace(/j\$|\$|,|\s/gi, "");
  if (cleaned === "") return undefined;
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) return undefined;
  const n = Number(cleaned);
  return Number.isFinite(n) && n <= 1e12 ? n : undefined;
}

const sum = (values: Record<string, number> | undefined) =>
  Object.values(values ?? {}).reduce((a, b) => a + (Number.isFinite(b) && b > 0 ? b : 0), 0);
const amt = (n: number | undefined) => (Number.isFinite(n) && (n as number) > 0 ? (n as number) : 0);

export type MonthlyPicture = {
  sales: number;
  variableCosts: number;
  fixedCosts: number;
  costs: number;
  beforeOwner: number;
  ownerPay: number;
  loanPayments: number;
  left: number;
};

/** A normal month: money in, money out and what's left. */
export function normalMonth(f: Financials): MonthlyPicture {
  const sales = sum(f.sales);
  const variableCosts = amt(f.costs[VARIABLE_COST]);
  const fixedCosts = sum(f.costs) - variableCosts;
  const costs = variableCosts + fixedCosts;
  const ownerPay = amt(f.ownerPay);
  const loanPayments = amt(f.loanPayments);
  return {
    sales,
    variableCosts,
    fixedCosts,
    costs,
    beforeOwner: sales - costs,
    ownerPay,
    loanPayments,
    left: sales - costs - ownerPay - loanPayments,
  };
}

export type CashMonth = { month: number; kind: MonthKind; moneyIn: number; moneyOut: number; left: number; balance: number };

/**
 * The next 12 months, starting at `startMonth` (0 = January).
 * Slow/busy months use the amounts typed for them (or the normal month if blank).
 * The variable cost moves with sales in proportion; other costs stay the same.
 * `extraPayment` adds a monthly payment to every month (for the payment check).
 */
export function cashFlow(f: Financials, startMonth: number, extraPayment = 0): CashMonth[] {
  const n = normalMonth(f);
  const ratio = n.sales > 0 ? n.variableCosts / n.sales : 0;
  let balance = amt(f.cashNow);
  return Array.from({ length: 12 }, (_, i) => {
    const month = (startMonth + i) % 12;
    const kind = f.months[month] ?? "normal";
    const moneyIn =
      kind === "slow" && f.slowSales !== undefined ? amt(f.slowSales)
      : kind === "busy" && f.busySales !== undefined ? amt(f.busySales)
      : n.sales;
    const variable = n.sales > 0 ? moneyIn * ratio : n.variableCosts;
    const moneyOut = variable + n.fixedCosts + n.ownerPay + n.loanPayments + amt(extraPayment);
    const left = moneyIn - moneyOut;
    balance += left;
    return { month, kind, moneyIn, moneyOut, left, balance };
  });
}

export function ownsOwes(f: Financials) {
  const owns = sum(f.owns);
  const owes = sum(f.owes);
  return { owns, owes, difference: owns - owes };
}

/**
 * The lowest bank balance over the next 12 months, counting today's cash too
 * (month = null means "today": e.g. a busy month comes first and the balance only goes up).
 */
export function lowestPoint(f: Financials, startMonth: number, extraPayment = 0): { balance: number; month: number | null } {
  const months = cashFlow(f, startMonth, extraPayment);
  const lowest = months.reduce((a, b) => (b.balance < a.balance ? b : a));
  const today = amt(f.cashNow);
  return today <= lowest.balance ? { balance: today, month: null } : { balance: lowest.balance, month: lowest.month };
}

/** What a monthly payment would leave: in a normal month, in the slowest month, and the lowest bank balance. */
export function paymentCheck(f: Financials, payment: number, startMonth: number) {
  const months = cashFlow(f, startMonth, payment);
  const slowest = months.reduce((a, b) => (b.left < a.left ? b : a));
  const lowest = lowestPoint(f, startMonth, payment);
  return {
    afterNormal: normalMonth(f).left - amt(payment),
    afterSlowest: slowest.left,
    slowestMonth: slowest.month,
    lowestBalance: lowest.balance,
    lowestMonth: lowest.month,
  };
}

/** Standard monthly loan payment (equal payments). For the clearly-marked example calculator only. */
export function examplePayment(amount: number, ratePercentYear: number, years: number): number {
  const n = Math.round(years * 12);
  if (!(amount > 0) || !(n > 0)) return 0;
  const r = ratePercentYear / 100 / 12;
  return r === 0 ? amount / n : (amount * r) / (1 - (1 + r) ** -n);
}

/** Has the owner entered enough for a picture? (Any money in.) */
export const hasMoneyPicture = (f: Financials | undefined) => !!f && sum(f.sales) > 0;

/** Totals the coach may see: numbers only, rounded. */
export function coachTotals(f: Financials, startMonth: number) {
  const n = normalMonth(f);
  const months = cashFlow(f, startMonth);
  const slowest = months.reduce((a, b) => (b.left < a.left ? b : a));
  const lowest = lowestPoint(f, startMonth);
  const oo = ownsOwes(f);
  const r = (x: number) => Math.round(x);
  return {
    monthlySales: r(n.sales),
    monthlyCosts: r(n.costs),
    ownerPay: r(n.ownerPay),
    loanPayments: r(n.loanPayments),
    leftNormalMonth: r(n.left),
    leftSlowestMonth: r(slowest.left),
    slowestMonth: slowest.month,
    lowestBankBalance: r(lowest.balance),
    cashNow: r(amt(f.cashNow)),
    owns: r(oo.owns),
    owes: r(oo.owes),
  };
}

export type CoachTotals = ReturnType<typeof coachTotals>;

/** "J$12,500" (whole dollars). Negative shows as "-J$1,200". */
export function money(n: number, currency = "J$"): string {
  const rounded = Math.round(n);
  const text = Math.abs(rounded).toLocaleString("en-US");
  return `${rounded < 0 ? "-" : ""}${currency}${text}`;
}
