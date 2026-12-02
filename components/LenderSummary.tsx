"use client";
// The one-page lender summary. "Save as PDF" uses the phone's own print-to-PDF, so nothing is uploaded.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { celebrate } from "@/lib/celebrate";
import type { SiteContent, UiWords } from "@/lib/content";
import { fill } from "@/lib/readiness";
import type { Proof } from "@/lib/storage";
import { buildSummary, summaryText } from "@/lib/summary";
import { hasMoneyPicture } from "@/lib/financials";
import type { FinancialsContent, Programme, Question, ReadinessContent } from "@/lib/types";
import { MoneyReport } from "./MoneyResults";
import { useLoanFile } from "@/lib/useLoanFile";

type Props = {
  questions: Question[];
  readiness: ReadinessContent;
  words: SiteContent["summary"];
  ui: UiWords;
  /** Lesson id → title, for "lessons I've completed". */
  lessonTitles: Record<string, string>;
  financials: FinancialsContent;
  /** Every programme and grant, to show "the option I'm asking about". */
  programmes: Programme[];
  optionWords: { title: string; terms: string; source: string };
};

const statusStyle = {
  documented: "font-semibold text-brand",
  self_reported: "font-semibold text-amber-800",
  not_yet: "text-muted",
  unanswered: "text-muted",
};

export default function LenderSummary({
  questions,
  readiness,
  words,
  ui,
  lessonTitles,
  financials,
  programmes,
  optionWords,
}: Props) {
  const { file, proofs } = useLoanFile();
  const [withPhotos, setWithPhotos] = useState(false);
  const [copied, setCopied] = useState(false);
  const ready = !!file && Object.keys(file.answers).length > 0;
  useEffect(() => {
    if (ready) celebrate("summary", undefined, true);
  }, [ready]);

  if (!file) return <p className="text-muted">{ui.loading}</p>;

  if (Object.keys(file.answers).length === 0) {
    return (
      <div>
        <p className="text-lg">{words.empty}</p>
        <Link href="/start" className="mt-4 inline-block font-semibold text-brand underline">
          {words.back}
        </Link>
      </div>
    );
  }

  const proofInfo = proofs.map((p) => ({ itemId: p.itemId, name: p.name, isImage: p.type.startsWith("image/") }));
  const summary = buildSummary(file, questions, readiness, proofInfo);
  const date = new Date().toLocaleDateString("en-JM", { day: "numeric", month: "long", year: "numeric" });
  const prepared = fill(words.prepared_on, { date });
  const counts = fill(words.checklist_counts, summary.progress);
  const lessons = (file.lessons ?? []).map((id) => lessonTitles[id]).filter(Boolean);
  const chosen = programmes.find((x) => x.id === file.option);
  // The chosen option's own questions come first, then the general ones (up to 5 in all).
  const askQuestions = [...new Set([...(chosen?.ask_lender ?? []), ...words.ask_lender])].slice(0, chosen ? 4 : 5);
  const documentedIds = new Set(summary.rows.filter((r) => r.status === "documented").map((r) => r.id));
  const photoPages = proofs.filter((p) => p.type.startsWith("image/") && documentedIds.has(p.itemId));
  const labelFor = (itemId: string) => summary.rows.find((r) => r.id === itemId)?.label ?? "";

  async function share() {
    const text = summaryText(
      summary,
      {
        title: words.title,
        subtitle: chosen ? `${words.subtitle}\n${optionWords.title}: ${chosen.name}` : words.subtitle,
        prepared,
        counts,
        footer: words.footer,
      },
      lessons,
      words.lessons_title,
    );
    if (navigator.share) {
      try {
        await navigator.share({ title: words.title, text });
        return;
      } catch {
        // Cancelled or not allowed: fall back to copying.
      }
    }
    await navigator.clipboard?.writeText(text);
    setCopied(true);
  }

  return (
    <>
      {/* Controls: never printed */}
      <div className="no-print mb-6 flex flex-col gap-3">
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-14 rounded-xl bg-brand px-6 text-lg font-semibold text-white"
        >
          {words.print_button}
        </button>
        <p className="text-sm text-muted">{words.print_help}</p>
        <button
          type="button"
          onClick={() => void share()}
          className="min-h-12 rounded-xl border-2 border-brand px-6 font-semibold text-brand"
        >
          {words.share_button}
        </button>
        {copied && <p className="text-sm text-brand">{words.copied}</p>}
        {photoPages.length > 0 && (
          <label className="flex items-start gap-3 rounded-xl bg-white p-4">
            <input
              type="checkbox"
              checked={withPhotos}
              onChange={(e) => setWithPhotos(e.target.checked)}
              className="mt-1 h-5 w-5 accent-[var(--brand)]"
            />
            <span>
              <span className="font-semibold">{words.include_photos}</span>
              <br />
              <span className="text-sm text-muted">{words.include_photos_help}</span>
            </span>
          </label>
        )}
        <Link href="/file" className="min-h-11 font-semibold text-brand underline underline-offset-4">
          ← {words.back}
        </Link>
      </div>

      {/* The page itself */}
      <article className="summary-page rounded-2xl bg-white p-5 text-[15px] leading-snug ring-1 ring-black/10">
        <header className="border-b border-black/20 pb-3">
          <h1 className="text-2xl font-bold">{words.title}</h1>
          <p className="text-sm">{words.subtitle}</p>
          <p className="text-sm text-muted">{prepared}</p>
        </header>

        <section className="summary-fillin mt-3 grid gap-2">
          {words.fill_in.map((label) => (
            <p key={label} className="flex items-end gap-2 text-sm">
              <span className="shrink-0 font-semibold">{label}:</span>
              <span className="mb-1 flex-1 border-b border-dotted border-black/50" />
            </p>
          ))}
        </section>

        <section className="mt-4">
          <h2 className="text-base font-bold">{words.business_title}</h2>
          <dl className="summary-business mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
            {summary.business.map((b) => (
              <div key={b.label} className="contents">
                <dt className="font-semibold">{b.label}</dt>
                <dd>{b.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {chosen && (
          <section className="mt-4 rounded-lg border border-black/20 p-3">
            <h2 className="text-base font-bold">{optionWords.title}</h2>
            <p className="text-sm font-semibold">{chosen.name}</p>
            <p className="mt-0.5 text-xs">
              <span className="font-semibold">{optionWords.terms}:</span> {chosen.terms.slice(0, 3).join(" · ")}
            </p>
            <p className="break-all text-xs text-muted">
              {optionWords.source}: {chosen.source}
            </p>
          </section>
        )}

        <section className="mt-4">
          <h2 className="text-base font-bold">{words.checklist_title}</h2>
          <p className="text-sm">{counts}</p>
          <table className="mt-1 w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-black/30 text-left">
                <th className="py-1 pr-2 font-semibold">{words.col_item}</th>
                <th className="py-1 font-semibold">{words.col_status}</th>
              </tr>
            </thead>
            <tbody>
              {summary.rows.map((row) => (
                <tr key={row.id} className="border-b border-black/10 align-top">
                  <td className="py-1 pr-2">
                    {row.label}
                    {row.inPerson && <span className="block text-xs text-muted">{words.original_in_person}</span>}
                    {row.proofs.length > 0 && (
                      <span className="block text-xs text-muted">
                        {fill(words.proof_files, {
                          files: row.proofs
                            .map((p) => (p.isImage ? p.name : `${p.name} ${words.pdf_on_request}`))
                            .join(", "),
                        })}
                      </span>
                    )}
                  </td>
                  <td className={`whitespace-nowrap py-1 ${statusStyle[row.status]}`}>{row.statusLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {lessons.length > 0 && (
          <section className="mt-4">
            <h2 className="text-base font-bold">{words.lessons_title}</h2>
            <p className="mt-1 text-sm">{lessons.join(" · ")}</p>
          </section>
        )}

        <section className="mt-4">
          <h2 className="text-base font-bold">{words.ask_title}</h2>
          <ol className="mt-1 list-decimal pl-5 text-sm">
            {askQuestions.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
        </section>

        <footer className="mt-4 border-t border-black/20 pt-2 text-xs text-muted">{words.footer}</footer>
      </article>

      {file.financials && hasMoneyPicture(file.financials) && (
        <article className="money-page mt-6 rounded-2xl bg-white p-5 text-[15px] leading-snug ring-1 ring-black/10">
          <h2 className="text-xl font-bold">{financials.results.summary_title}</h2>
          <p className="mt-1 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold">{financials.draft_label}</p>
          <MoneyReport f={file.financials} content={financials} startMonth={new Date().getMonth()} compact />
          <footer className="mt-4 border-t border-black/20 pt-2 text-xs text-muted">{words.footer}</footer>
        </article>
      )}

      {withPhotos &&
        photoPages.map((p) => (
          <PhotoPage key={p.id} proof={p} caption={fill(words.photo_caption, { item: labelFor(p.itemId) })} />
        ))}
    </>
  );
}

/** One proof photo on its own printed page. */
function PhotoPage({ proof, caption }: { proof: Proof; caption: string }) {
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (!img.current) return;
    const url = URL.createObjectURL(proof.blob);
    img.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [proof.blob]);

  return (
    <section className="photo-page mt-6 rounded-2xl bg-white p-5 ring-1 ring-black/10">
      <p className="text-sm font-semibold">{caption}</p>
      <p className="text-xs text-muted">{proof.name}</p>
      {/* eslint-disable-next-line @next/next/no-img-element -- a local photo from the phone */}
      <img ref={img} alt={caption} className="mt-3 max-h-[80vh] w-full object-contain" />
    </section>
  );
}
