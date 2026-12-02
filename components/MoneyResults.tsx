"use client";
// "My money" results: the owner's draft financials, always marked as unverified.
import Link from "next/link";
import { useState } from "react";
import type { UiWords } from "@/lib/content";
import {
  cashFlow,
  examplePayment,
  hasMoneyPicture,
  money,
  normalMonth,
  lowestPoint,
  ownsOwes,
  paymentCheck,
  type Financials,
} from "@/lib/financials";
import { fill } from "@/lib/readiness";
import type { FinancialsContent } from "@/lib/types";
import { takePaymentExample, useLoanFile } from "@/lib/useLoanFile";
import AmountInput from "./AmountInput";
import AskCoach from "./AskCoach";

type Props = {
  content: FinancialsContent;
  ui: UiWords;
  coachLabel: string;
};

export default function MoneyResults({ content, ui, coachLabel }: Props) {
  const { file, updateFinancials, setItem } = useLoanFile();
  if (!file) return <p className="mt-6 text-muted">{ui.loading}</p>;

  const f = file.financials;
  if (!hasMoneyPicture(f)) {
    return (
      <div className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-black/10">
        <p className="leading-relaxed">{content.card_text}</p>
        <Link
          href="/file/money/guide"
          className="mt-4 flex min-h-12 items-center justify-center rounded-xl bg-brand px-6 text-lg font-semibold text-white"
        >
          {content.card_start} →
        </Link>
      </div>
    );
  }

  const r = content.results;
  const startMonth = new Date().getMonth();
  const statementsHave = file.items.statements === "have";

  return (
    <>
      <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold">{content.draft_label}</p>
      <MoneyReport f={f!} content={content} startMonth={startMonth} />
      <PaymentCheck f={f!} content={content} startMonth={startMonth} onPayment={(p) => updateFinancials((x) => ({ ...x, payment: p }))} />

      <section className="mt-6 rounded-2xl bg-brand/5 p-5">
        {statementsHave ? (
          <p className="font-semibold text-brand">✓ {r.marked_statements}</p>
        ) : (
          <>
            <p className="leading-relaxed">{r.mark_statements}</p>
            <button
              type="button"
              onClick={() => setItem("statements", "have")}
              className="mt-3 min-h-12 rounded-xl bg-brand px-5 font-semibold text-white"
            >
              {r.mark_statements_button}
            </button>
          </>
        )}
      </section>

      <div className="mt-6 flex flex-col items-start gap-3">
        <AskCoach label={coachLabel} question={r.coach_question} />
        <Link href="/file/money/guide" className="min-h-11 font-semibold text-brand underline underline-offset-4">
          {content.card_edit}
        </Link>
      </div>
    </>
  );
}

/** The report itself. Also used on the lender summary's page 2. */
export function MoneyReport({
  f,
  content,
  startMonth,
  compact = false,
}: {
  f: Financials;
  content: FinancialsContent;
  startMonth: number;
  compact?: boolean;
}) {
  const r = content.results;
  const c = content.currency;
  const n = normalMonth(f);
  const months = cashFlow(f, startMonth);
  const lowest = lowestPoint(f, startMonth);
  const oo = ownsOwes(f);
  const biggest = Math.max(1, ...months.map((m) => Math.max(m.moneyIn, m.moneyOut)));
  const shown = (v: number | undefined) => (v === undefined ? content.not_given : money(v, c));
  const card = compact ? "mt-3" : "mt-6 rounded-2xl bg-white p-5 ring-1 ring-black/10";

  return (
    <>
      <section className={card}>
        <h2 className="text-lg font-bold">{r.pl_title}</h2>
        <table className="mt-2 w-full text-sm">
          <tbody>
            <Row label={r.money_in} value={money(n.sales, c)} strong />
            <Row label={r.costs_total} value={`– ${money(n.costs, c)}`} />
            <Row label={r.before_you} value={money(n.beforeOwner, c)} />
            <Row label={r.owner_pay} value={`– ${shown(f.ownerPay)}`} />
            <Row label={r.loan_payments} value={`– ${shown(f.loanPayments)}`} />
            <Row label={r.left} value={money(n.left, c)} strong negative={n.left < 0} />
          </tbody>
        </table>
        {n.left < 0 && <p className="mt-2 text-sm text-coral-dark">{r.left_negative}</p>}
      </section>

      <section className={card}>
        <h2 className="text-lg font-bold">{r.cash_title}</h2>
        <p className="text-sm text-muted">{r.cash_note}</p>
        {!compact && (
          <div className="mt-4 flex h-32 items-end gap-1" aria-hidden="true">
            {months.map((m) => (
              <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                <div className="flex h-28 w-full items-end gap-px">
                  <div className="flex-1 rounded-t bg-brand" style={{ height: `${(m.moneyIn / biggest) * 100}%` }} />
                  <div className="flex-1 rounded-t bg-coral/70" style={{ height: `${(m.moneyOut / biggest) * 100}%` }} />
                </div>
                <span className="text-[10px] text-muted">{content.months[m.month].slice(0, 1)}</span>
              </div>
            ))}
          </div>
        )}
        <table className="mt-3 w-full text-right text-xs tabular-nums">
          <thead>
            <tr className="border-b border-black/20 text-muted">
              <th className="py-1 text-left font-semibold">{r.col_month}</th>
              <th className="py-1 font-semibold">{r.col_in}</th>
              <th className="py-1 font-semibold">{r.col_out}</th>
              <th className="py-1 font-semibold">{r.col_left}</th>
              <th className="py-1 font-semibold">{r.col_balance}</th>
            </tr>
          </thead>
          <tbody>
            {months.map((m) => (
              <tr key={m.month} className="border-b border-black/5">
                <td className="py-0.5 text-left">
                  {content.months[m.month]}
                  {m.kind !== "normal" && <span className="text-muted"> · {content.steps.seasons[m.kind]}</span>}
                </td>
                <td>{money(m.moneyIn, "")}</td>
                <td>{money(m.moneyOut, "")}</td>
                <td className={m.left < 0 ? "text-coral-dark" : ""}>{money(m.left, "")}</td>
                <td className={m.balance < 0 ? "font-semibold text-coral-dark" : ""}>{money(m.balance, "")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-sm">{fill(r.balance_start, { amount: shown(f.cashNow) })}</p>
        <p className="text-sm">
          {lowest.month === null
            ? fill(r.lowest_today, { amount: money(lowest.balance, c) })
            : fill(r.lowest, { amount: money(lowest.balance, c), month: content.months[lowest.month] })}
        </p>
      </section>

      <section className={card}>
        <h2 className="text-lg font-bold">{r.owns_title}</h2>
        <table className="mt-2 w-full text-sm">
          <tbody>
            <Row label={r.owns_total} value={money(oo.owns, c)} />
            <Row label={r.owes_total} value={money(oo.owes, c)} />
            <Row label={r.difference} value={money(oo.difference, c)} strong negative={oo.difference < 0} />
          </tbody>
        </table>
      </section>
    </>
  );
}

function Row({ label, value, strong, negative }: { label: string; value: string; strong?: boolean; negative?: boolean }) {
  return (
    <tr className={strong ? "border-t border-black/20" : ""}>
      <td className={`py-1 ${strong ? "font-bold" : ""}`}>{label}</td>
      <td className={`py-1 text-right tabular-nums ${strong ? "font-bold" : ""} ${negative ? "text-coral-dark" : ""}`}>
        {value}
      </td>
    </tr>
  );
}

function PaymentCheck({
  f,
  content,
  startMonth,
  onPayment,
}: {
  f: Financials;
  content: FinancialsContent;
  startMonth: number;
  onPayment: (p: number | undefined) => void;
}) {
  const r = content.results;
  const c = content.currency;
  // From "Try this payment" on My options, if any: the programme's stated rate and term (read once).
  const [fromOption] = useState(() => (typeof window === "undefined" ? null : takePaymentExample()));
  const [calc, setCalc] = useState<{ amount?: number; rate?: number; years?: number }>(() => ({
    rate: fromOption?.rate,
    years: fromOption?.years,
  }));
  const example = examplePayment(calc.amount ?? 0, calc.rate ?? 0, calc.years ?? 0);
  const check = f.payment !== undefined ? paymentCheck(f, f.payment, startMonth) : null;

  return (
    <section className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-black/10">
      <h2 className="text-lg font-bold">{r.payment_title}</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">{r.payment_help}</p>
      <div className="mt-3">
        <AmountInput
          key={`payment-${f.payment ?? "none"}`}
          id="payment"
          label={r.payment_label}
          value={f.payment}
          currency={c}
          placeholder={content.amount_placeholder}
          onChange={onPayment}
        />
      </div>
      {check && (
        <ul className="mt-3 space-y-1 text-sm">
          <li className={check.afterNormal < 0 ? "text-coral-dark" : ""}>{fill(r.after_normal, { amount: money(check.afterNormal, c) })}</li>
          <li className={check.afterSlowest < 0 ? "text-coral-dark" : ""}>
            {fill(r.after_slowest, { amount: money(check.afterSlowest, c), month: content.months[check.slowestMonth] })}
          </li>
          <li className={check.lowestBalance < 0 ? "font-semibold text-coral-dark" : ""}>
            {fill(r.lowest_with_payment, { amount: money(check.lowestBalance, c) })}
          </li>
        </ul>
      )}

      <details id="payment-example" open={!!fromOption} className="mt-4 rounded-xl bg-background p-4">
        <summary className="min-h-8 cursor-pointer font-semibold">{r.calc_title}</summary>
        <p className="mt-2 text-sm text-muted">{r.calc_note}</p>
        <div className="mt-3 flex flex-col gap-3">
          <AmountInput id="calc-amount" label={r.calc_amount} value={calc.amount} currency={c} placeholder="0" onChange={(v) => setCalc((x) => ({ ...x, amount: v }))} />
          <AmountInput id="calc-rate" label={r.calc_rate} value={calc.rate} currency="%" placeholder="0" onChange={(v) => setCalc((x) => ({ ...x, rate: v }))} />
          <AmountInput id="calc-years" label={r.calc_years} value={calc.years} currency="" placeholder="0" onChange={(v) => setCalc((x) => ({ ...x, years: v }))} />
        </div>
        {example > 0 && (
          <div className="mt-3">
            <p className="font-semibold">{fill(r.calc_result, { amount: money(example, c) })}</p>
            <button
              type="button"
              onClick={() => onPayment(Math.round(example))}
              className="mt-2 min-h-11 rounded-xl border-2 border-brand px-4 font-semibold text-brand"
            >
              {r.calc_use}
            </button>
          </div>
        )}
      </details>
    </section>
  );
}
