"use client";
// "My options": possible fits from the owner's answers, with reasons, terms, sources and lenders near them.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { celebrate } from "@/lib/celebrate";
import type { CollateralContent, OptionsWords, UiWords } from "@/lib/content";
import { hasMoneyPicture } from "@/lib/financials";
import { lendersOf } from "@/lib/lenders";
import { buildOptions, type Fit } from "@/lib/options";
import { fill } from "@/lib/readiness";
import type { ChecklistItem, LendersContent, ProgrammesContent, Question } from "@/lib/types";
import { setPaymentExample, useLoanFile } from "@/lib/useLoanFile";
import AskCoach from "./AskCoach";
import { CheckIcon, CoinsIcon, ShopIcon, SparkIcon, TargetIcon } from "./icons";
import LenderList from "./LenderList";

type Props = {
  programmes: ProgrammesContent;
  lenders: LendersContent;
  collateral: CollateralContent;
  checklist: ChecklistItem[];
  questions: Question[];
  words: OptionsWords;
  ui: UiWords;
  coachLabel: string;
};

export default function OptionsView(props: Props) {
  const { programmes, collateral, checklist, questions, words, ui } = props;
  const { file } = useLoanFile();
  if (!file) return <p className="mt-6 text-muted">{ui.loading}</p>;

  if (Object.keys(file.answers).length === 0) {
    return (
      <div className="card mt-6 p-5">
        <p className="text-lg">{words.empty}</p>
        <Link href="/start" className="mt-4 flex min-h-12 items-center justify-center rounded-xl bg-brand px-6 text-lg font-semibold text-white">
          {words.empty_button} →
        </Link>
      </div>
    );
  }

  const o = buildOptions(file, programmes, checklist, questions, words);

  return (
    <>
      {o.getFormal.length > 0 && (
        <section className="card rise-in mt-6 border-l-8 border-coral p-5">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <ShopIcon size={22} /> {words.get_formal.title}
          </h2>
          <p className="mt-1 leading-relaxed text-muted">{words.get_formal.text}</p>
          <ul className="mt-3 list-disc space-y-1 pl-5">
            {o.getFormal.map((item) => (
              <li key={item.id}>
                <Link href={`/file#item-${item.id}`} className="font-semibold underline underline-offset-4">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {o.fits.map((fit, i) => (
        <FitCard key={fit.programme.id} fit={fit} index={i} {...props} parish={file.answers.parish} chosen={file.option} hasMoney={hasMoneyPicture(file.financials)} />
      ))}

      {o.collateralHelp && (
        <section className="card mt-6 border-l-8 border-gold p-5">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <CoinsIcon size={22} /> {words.collateral_help.title}
          </h2>
          <p className="mt-2 leading-relaxed">{collateral.intro}</p>
          <p className="mt-3 font-semibold">{collateral.guarantee.name}</p>
          <p className="leading-relaxed">{collateral.guarantee.what}</p>
          <p className="mt-3 leading-relaxed">{collateral.movable.what}</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {collateral.movable.examples.map((e) => (
              <li key={e.id} className="rounded-full bg-gold/15 px-3 py-1 text-sm font-medium">
                {e.label}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-muted">{collateral.movable.note}</p>
          <p className="mt-3 rounded-xl bg-background px-4 py-3 font-semibold">{words.collateral_help.ask}</p>
          <SourceLine words={words} source={o.collateralHelp.source} date={o.collateralHelp.last_checked} draft={o.collateralHelp.status === "draft"} />
        </section>
      )}

      {o.grants.length > 0 && (
        <section className="mt-8">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <SparkIcon size={22} /> {words.grants_title}
          </h2>
          {o.grants.map((g) => (
            <article key={g.programme.id} className="card mt-3 p-5">
              <p className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${g.programme.open ? "bg-brand text-white" : "bg-black/5 text-muted"}`}>
                {g.programme.open ? words.grant_open : fill(words.grant_closed, { note: g.programme.closed_note ?? "" })}
              </p>
              <h3 className="mt-2 text-lg font-bold leading-snug">{g.programme.name}</h3>
              <p className="mt-1 leading-relaxed">{g.programme.for}</p>
              <Reasons fit={g} words={words} />
              {g.programme.check && <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold">{g.programme.check}</p>}
              <Terms terms={g.programme.terms} words={words} />
              <SourceLine words={words} source={g.programme.source} date={g.programme.last_checked} draft={g.programme.status === "draft"} />
            </article>
          ))}
        </section>
      )}

      <Link href="/lenders" className="mt-8 min-h-11 font-semibold text-brand underline underline-offset-4">
        {words.lenders.page_link} →
      </Link>
    </>
  );
}

function FitCard({
  fit,
  index,
  programmes,
  lenders,
  words,
  coachLabel,
  parish,
  chosen,
  hasMoney,
}: Props & { fit: Fit; index: number; parish?: string; chosen?: string; hasMoney: boolean }) {
  const router = useRouter();
  const { chooseOption } = useLoanFile();
  const [open, setOpen] = useState(false);
  const [lenderParish, setLenderParish] = useState(parish);
  const p = fit.programme;
  const isChosen = chosen === p.id;

  return (
    <article className={`card rise-in mt-6 p-5 ${isChosen ? "ring-4 ring-gold" : ""}`} style={{ animationDelay: `${index * 70}ms` }}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${fit.general ? "bg-black/5 text-muted" : "bg-brand text-white"}`}>
          {fit.general ? words.general_route : words.possible_fit}
        </span>
        {p.status === "draft" && <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">{words.check_with_dbj}</span>}
      </div>
      <h2 className="mt-2 flex items-start gap-2 text-xl font-bold leading-snug">
        <TargetIcon size={22} className="mt-0.5 shrink-0 text-brand" /> {p.name}
      </h2>
      <p className="mt-1 leading-relaxed">{p.for}</p>

      <Reasons fit={fit} words={words} />
      {p.check && <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold">{p.check}</p>}
      <Terms terms={p.terms} words={words} />
      {fit.general && p.not_for && <p className="mt-2 text-sm text-muted">{fill(words.not_for, { list: p.not_for })}</p>}
      {p.through && <p className="mt-2 text-sm">{fill(words.through, { who: p.through })}</p>}

      {p.ask_lender && p.ask_lender.length > 0 && (
        <section className="mt-3">
          <h3 className="font-bold">{words.ask_title}</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-relaxed">
            {p.ask_lender.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        </section>
      )}
      <SourceLine words={words} source={p.source} date={p.last_checked} draft={false} />

      <div className="mt-4 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setOpen((x) => !x)}
          aria-expanded={open}
          className="min-h-12 rounded-xl border-2 border-brand px-5 font-semibold text-brand"
        >
          {open ? words.lenders.hide : words.lenders.find}
        </button>
        {open && (
          <div className="rounded-xl border border-black/10 p-3">
            <label className="text-sm font-semibold" htmlFor={`parish-${p.id}`}>
              {words.lenders.parish_label}
            </label>
            <select
              id={`parish-${p.id}`}
              value={lenderParish ?? ""}
              onChange={(e) => setLenderParish(e.target.value || undefined)}
              className="mt-1 min-h-11 w-full rounded-lg border-2 border-black/15 bg-white px-2"
            >
              <option value="">—</option>
              {lenders.parishes.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
            <LenderList
              lenders={lendersOf(p, lenders.lenders)}
              parish={lenderParish}
              types={lenders.types}
              programmes={programmes.programmes}
              words={words.lenders}
            />
          </div>
        )}

        {isChosen ? (
          <p className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gold/20 font-bold text-gold-dark">
            <CheckIcon size={20} /> {words.chosen}
          </p>
        ) : (
          <button
            type="button"
            onClick={() => {
              chooseOption(p.id);
              celebrate("option", p.name);
            }}
            className="min-h-12 rounded-xl bg-brand px-5 font-semibold text-white"
          >
            {words.choose}
          </button>
        )}

        {p.example && hasMoney && (
          <button
            type="button"
            onClick={() => {
              setPaymentExample(p.example!);
              router.push("/file/money#payment-example");
            }}
            className="min-h-11 text-sm font-semibold text-brand underline underline-offset-4"
          >
            {fill(words.try_payment, { rate: String(p.example.rate), years: String(p.example.years) })}
          </button>
        )}

        <AskCoach className="self-start" label={coachLabel} question={fill(words.coach_question, { name: p.name })} />
      </div>
    </article>
  );
}

function Reasons({ fit, words }: { fit: Fit; words: OptionsWords }) {
  if (fit.reasons.length === 0 && fit.toCheck.length === 0) return null;
  return (
    <section className="mt-3">
      {fit.reasons.length > 0 && (
        <>
          <h3 className="font-bold">{words.why_title}</h3>
          <ul className="mt-1 space-y-1 text-sm leading-relaxed">
            {fit.reasons.map((r) => (
              <li key={r} className="flex gap-2">
                <CheckIcon size={18} className="mt-0.5 shrink-0 text-brand" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {fit.toCheck.length > 0 && (
        <>
          <h3 className="mt-2 font-bold">{words.to_check_title}</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-relaxed">
            {fit.toCheck.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function Terms({ terms, words }: { terms: string[]; words: OptionsWords }) {
  if (!terms?.length) return null;
  return (
    <section className="mt-3 rounded-xl bg-background p-3">
      <h3 className="text-sm font-bold">{words.terms_title}</h3>
      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-relaxed">
        {terms.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </section>
  );
}

function SourceLine({ words, source, date, draft }: { words: OptionsWords; source: string; date: string; draft: boolean }) {
  return (
    <p className="mt-3 text-xs text-muted">
      {words.source}:{" "}
      <a href={source} target="_blank" rel="noopener noreferrer" className="break-all underline">
        {source.replace(/^https:\/\//, "")}
      </a>
      {" · "}
      {fill(words.last_checked, { date: String(date) })}
      {draft && <> · {words.check_with_dbj}</>}
    </p>
  );
}
