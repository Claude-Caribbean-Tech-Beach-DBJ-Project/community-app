"use client";
// "My money" walk-through: one step per screen. The owner types every number; blanks stay blank.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { celebrate } from "@/lib/celebrate";
import type { UiWords } from "@/lib/content";
import { emptyFinancials, VARIABLE_COST, type Financials, type MonthKind } from "@/lib/financials";
import { fill } from "@/lib/readiness";
import type { FinancialsContent } from "@/lib/types";
import { useLoanFile } from "@/lib/useLoanFile";
import AmountInput from "./AmountInput";
import AskCoach from "./AskCoach";
import { ChartIcon } from "./icons";
import { ScreenShell } from "./ui";

type Props = {
  content: FinancialsContent;
  ui: UiWords;
  coach: { label: string; template: string };
};

const STEPS = ["intro", "sales", "costs", "you", "seasons", "cash", "owns", "owes"] as const;
type Step = (typeof STEPS)[number];
const NEXT_KIND: Record<MonthKind, MonthKind> = { normal: "slow", slow: "busy", busy: "normal" };

export default function MoneyGuide({ content, ui, coach }: Props) {
  const router = useRouter();
  const { file, updateFinancials } = useLoanFile();
  const [index, setIndex] = useState(0);

  if (!file) return <ScreenShell><p className="text-muted">{ui.loading}</p></ScreenShell>;

  const f = file.financials ?? emptyFinancials();
  const sector = file.answers.sector;
  const salesLines = content.sales_lines[sector] ?? content.sales_lines.default;
  const costLines = [
    { id: VARIABLE_COST, label: content.variable_cost[sector] ?? content.variable_cost.default },
    ...content.cost_lines,
  ];
  const step: Step = STEPS[index];
  const isLast = index === STEPS.length - 1;

  const go = (i: number) => {
    setIndex(i);
    window.scrollTo(0, 0);
  };
  const next = () => {
    if (isLast) {
      updateFinancials((x) => ({ ...x, done: true }));
      celebrate("money");
      router.push("/file/money");
    } else go(index + 1);
  };
  const set = (change: (x: Financials) => Financials) => updateFinancials(change);
  const field = (
    group: "sales" | "costs" | "owns" | "owes",
    line: { id: string; label: string },
  ) => (
    <AmountInput
      key={`${group}-${line.id}`}
      id={`${group}-${line.id}`}
      label={line.label}
      value={f[group][line.id]}
      currency={content.currency}
      placeholder={content.amount_placeholder}
      onChange={(v) =>
        set((x) => {
          const values = { ...x[group] };
          if (v === undefined) delete values[line.id];
          else values[line.id] = v;
          return { ...x, [group]: values };
        })
      }
    />
  );
  const single = (key: "ownerPay" | "loanPayments" | "slowSales" | "busySales" | "cashNow", label: string, hint?: string) => (
    <AmountInput
      key={key}
      id={key}
      label={label}
      hint={hint}
      value={f[key]}
      currency={content.currency}
      placeholder={content.amount_placeholder}
      onChange={(v) => set((x) => ({ ...x, [key]: v }))}
    />
  );

  const s = content.steps;
  const title = s[step].title;

  return (
    <ScreenShell>
      <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-brand">
        <ChartIcon size={18} /> {content.short_title}
      </p>
      {step !== "intro" && (
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/10" aria-hidden="true">
          <div className="h-full rounded-full bg-gold transition-all" style={{ width: `${(index / (STEPS.length - 1)) * 100}%` }} />
        </div>
      )}
      <p className="mt-3 text-sm font-medium text-muted">{fill(ui.item_count, { n: index + 1, total: STEPS.length })}</p>
      <h1 className="mt-1 text-2xl font-bold leading-snug">{title}</h1>

      {step === "intro" ? (
        <div className="mt-4 flex flex-col gap-3 text-lg leading-relaxed">
          {s.intro.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold">{content.draft_label}</p>
        </div>
      ) : (
        <p className="mt-2 leading-relaxed text-muted">{"help" in s[step] ? (s[step] as { help: string }).help : ""}</p>
      )}

      <div className="mt-5 flex flex-col gap-4">
        {step === "sales" && salesLines.map((l) => field("sales", l))}
        {step === "costs" && costLines.map((l) => field("costs", l))}
        {step === "you" && (
          <>
            {single("ownerPay", s.you.owner_pay)}
            {single("loanPayments", s.you.loan_payments)}
          </>
        )}
        {step === "seasons" && (
          <>
            <div className="grid grid-cols-4 gap-2">
              {content.months.map((m, i) => {
                const kind = f.months[i] ?? "normal";
                const style =
                  kind === "slow"
                    ? "border-coral bg-coral/15 text-coral-dark"
                    : kind === "busy"
                      ? "border-gold bg-gold/20 text-gold-dark"
                      : "border-black/15 bg-white";
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() =>
                      set((x) => {
                        const months = [...x.months];
                        months[i] = NEXT_KIND[months[i] ?? "normal"];
                        return { ...x, months };
                      })
                    }
                    className={`flex min-h-14 flex-col items-center justify-center rounded-xl border-2 text-sm font-semibold ${style}`}
                    aria-label={`${m}: ${s.seasons[kind]}`}
                  >
                    {m}
                    <span className="text-xs font-medium">{s.seasons[kind]}</span>
                  </button>
                );
              })}
            </div>
            {f.months.includes("slow") && single("slowSales", s.seasons.slow_amount, s.seasons.same_hint)}
            {f.months.includes("busy") && single("busySales", s.seasons.busy_amount, s.seasons.same_hint)}
          </>
        )}
        {step === "cash" && single("cashNow", s.cash.label)}
        {step === "owns" && content.owns_lines.map((l) => field("owns", l))}
        {step === "owes" && content.owes_lines.map((l) => field("owes", l))}
      </div>

      {step !== "intro" && (
        <AskCoach className="mt-6 self-start" label={coach.label} question={fill(coach.template, { item: title })} />
      )}

      <div className="mt-8 flex items-center justify-between gap-3">
        {index > 0 ? (
          <button type="button" onClick={() => go(index - 1)} className="min-h-12 px-2 text-lg font-medium text-brand">
            ← {ui.back}
          </button>
        ) : (
          <span />
        )}
        <button type="button" onClick={next} className="min-h-12 rounded-xl bg-brand px-6 text-lg font-semibold text-white">
          {step === "intro" ? s.intro.button : ui.next} →
        </button>
      </div>
    </ScreenShell>
  );
}
