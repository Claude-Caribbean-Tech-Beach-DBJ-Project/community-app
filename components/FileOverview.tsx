"use client";
// "My loan-ready file": progress, next steps, every item, and what happens at the lender.
import Link from "next/link";
import type { FileWords, LearnWords, SiteContent, UiWords } from "@/lib/content";
import { fill, firstUnanswered, nextSteps, progress, visibleGroups } from "@/lib/readiness";
import { helpForItem } from "@/lib/recommend";
import type { Lesson, ReadinessContent, SupportProgramme } from "@/lib/types";
import { countProofs, useLoanFile } from "@/lib/useLoanFile";
import { hasMoneyPicture } from "@/lib/financials";
import AskCoach from "./AskCoach";
import { ChartIcon, groupIcons, TargetIcon } from "./icons";
import ProgressRing from "./ProgressRing";
import ItemAnswer from "./ItemAnswer";
import { Notice } from "./ui";

type Props = {
  readiness: ReadinessContent;
  words: FileWords;
  ui: UiWords;
  howItWorks: SiteContent["how_it_works"];
  summaryButton: string;
  coachButton: string;
  coachAsk: { label: string; template: string };
  moneyCard: { title: string; text: string; start: string; open: string };
  optionsCard: { title: string; text: string; button: string };
  lessons: Lesson[];
  programmes: SupportProgramme[];
  learnWords: LearnWords;
};

const linkButton =
  "flex min-h-12 w-full items-center justify-center rounded-xl bg-brand px-6 text-lg font-semibold text-white";

export default function FileOverview({
  readiness,
  words,
  ui,
  howItWorks,
  summaryButton,
  coachButton,
  coachAsk,
  moneyCard,
  optionsCard,
  lessons,
  programmes,
  learnWords,
}: Props) {
  const loan = useLoanFile();
  const { file, proofs } = loan;

  if (!file) return <p className="mt-6 text-muted">{ui.loading}</p>;

  const isEmpty = Object.keys(file.answers).length === 0 && Object.keys(file.items).length === 0;
  if (isEmpty) {
    return (
      <div className="mt-6">
        <p className="text-lg">{words.empty}</p>
        <Link href="/start" className={`mt-6 ${linkButton}`}>
          {words.start}
        </Link>
      </div>
    );
  }

  const groups = visibleGroups(readiness.groups, file.answers);
  const items = groups.flatMap((g) => g.items);
  const proofCounts = countProofs(proofs);
  const p = progress(items, file, proofCounts);
  const steps = nextSteps(items, file, proofCounts, readiness.next_steps_count);
  const resumeAt = firstUnanswered(items, file);

  async function startOver() {
    if (!window.confirm(words.start_over_confirm)) return;
    await loan.startOver();
    window.scrollTo(0, 0);
  }

  return (
    <>
      {!loan.canSave && <Notice>{ui.storage_unavailable}</Notice>}

      <section className="card rise-in mt-4 p-5">
        <div className="flex items-center gap-4">
          <ProgressRing value={p.ready} total={p.total} documented={p.documented} />
          <div>
            <p className="text-xl font-extrabold leading-snug">{fill(words.progress, p)}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{words.progress_help}</p>
          </div>
        </div>

        <ul className="mt-5 grid grid-cols-2 gap-2">
          {groups.map((group) => {
            const gp = progress(group.items, file, proofCounts);
            const Icon = groupIcons[group.id];
            const done = gp.total > 0 && gp.ready === gp.total;
            return (
              <li key={group.id}>
                <a
                  href={`#group-${group.id}`}
                  className={`flex h-full flex-col gap-1 rounded-xl p-3 ${done ? "bg-brand text-white" : "bg-background"}`}
                >
                  <span className="flex items-center gap-2 text-sm font-bold">
                    {Icon && <Icon size={18} />} {group.title}
                  </span>
                  <span className={`h-1.5 overflow-hidden rounded-full ${done ? "bg-white/30" : "bg-black/10"}`} aria-hidden="true">
                    <span
                      className={`block h-full rounded-full ${done ? "bg-gold" : "bg-brand"}`}
                      style={{ width: `${gp.total ? (gp.ready / gp.total) * 100 : 0}%` }}
                    />
                  </span>
                  <span className={`text-xs ${done ? "text-white/90" : "text-muted"}`}>
                    {gp.ready}/{gp.total}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
        <Link
          href="/file/summary"
          className="mt-4 flex min-h-12 w-full items-center justify-center rounded-xl border-2 border-brand px-6 text-lg font-semibold text-brand"
        >
          {summaryButton} →
        </Link>
        <Link
          href="/coach"
          className="mt-3 flex min-h-12 w-full items-center justify-center rounded-xl bg-brand/10 px-6 text-lg font-semibold text-brand"
        >
          {coachButton} →
        </Link>
      </section>

      <Link href="/options" className="card mt-6 flex gap-4 border-l-8 border-brand p-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-white">
          <TargetIcon size={24} />
        </span>
        <span>
          <span className="block text-lg font-bold">{optionsCard.title}</span>
          <span className="mt-1 block text-sm leading-relaxed">{optionsCard.text}</span>
          <span className="mt-2 block font-semibold text-brand">{optionsCard.button} →</span>
        </span>
      </Link>

      <Link
        href={hasMoneyPicture(file.financials) ? "/file/money" : "/file/money/guide"}
        className="card mt-6 flex gap-4 border-l-8 border-gold p-5"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold text-white">
          <ChartIcon size={24} />
        </span>
        <span>
          <span className="block text-lg font-bold">{moneyCard.title}</span>
          <span className="mt-1 block text-sm leading-relaxed">{moneyCard.text}</span>
          <span className="mt-2 block font-semibold text-gold-dark">
            {hasMoneyPicture(file.financials) ? moneyCard.open : moneyCard.start} →
          </span>
        </span>
      </Link>

      <section className="mt-6">
        <h2 className="text-xl font-bold">{words.next_steps_title}</h2>
        {steps.length === 0 ? (
          <p className="mt-2 leading-relaxed">{words.all_done}</p>
        ) : (
          <ol className="mt-3 flex flex-col gap-3">
            {steps.map((step, i) => (
              <li key={step.item.id} className="card flex gap-3 p-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-extrabold text-white">
                  {i + 1}
                </span>
                <span className="leading-relaxed">
                  <a href={`#item-${step.item.id}`} className="font-semibold underline-offset-4 hover:underline">
                    {step.item.label}
                  </a>
                  <br />
                  {step.kind === "get" ? step.item.next : words.add_proof_step}
                  <StepHelp item={step.item} lessons={lessons} programmes={programmes} words={learnWords} />
                </span>
              </li>
            ))}
          </ol>
        )}
        <p className="mt-3 text-sm leading-relaxed text-muted">{readiness.help_line}</p>
        <Link href="/file/guide" className={`mt-5 ${linkButton}`}>
          {resumeAt ? words.continue_walkthrough : words.redo_walkthrough}
        </Link>
      </section>

      {groups.map((group) => (
        <section key={group.id} id={`group-${group.id}`} className="mt-10 scroll-mt-4">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            {(() => {
              const Icon = groupIcons[group.id];
              return Icon ? (
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-white">
                  <Icon size={20} />
                </span>
              ) : null;
            })()}
            {group.title}
          </h2>
          <ul className="mt-3 flex flex-col gap-4">
            {group.items.map((item) => (
              <li key={item.id} id={`item-${item.id}`} className="card scroll-mt-4 p-4">
                <h3 className="text-lg font-semibold leading-snug">{item.label}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{item.why}</p>
                <div className="mt-3">
                  <ItemAnswer
                    item={item}
                    choice={file.items[item.id]}
                    proofs={proofs.filter((pr) => pr.itemId === item.id)}
                    readiness={readiness}
                    words={words}
                    onChoose={(choice) => loan.setItem(item.id, choice)}
                    onAddProof={(f) => loan.addProof(item.id, f)}
                    onRemoveProof={loan.removeProof}
                  />
                </div>
                <AskCoach
                  className="mt-3"
                  label={coachAsk.label}
                  question={fill(coachAsk.template, { item: item.label })}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="mt-10 rounded-2xl bg-white p-5">
        <h2 className="text-xl font-bold">{howItWorks.title}</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 leading-relaxed">
          {howItWorks.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <p className="mt-3 leading-relaxed">{howItWorks.tip}</p>
      </section>

      <section className="mt-8 flex flex-col gap-4">
        <Link href="/start" className="min-h-11 font-semibold text-brand underline underline-offset-4">
          {words.edit_answers}
        </Link>
        <p className="text-sm leading-relaxed text-muted">{words.storage_note}</p>
        <button
          type="button"
          onClick={() => void startOver()}
          className="min-h-12 self-start rounded-xl border-2 border-red-700 px-5 font-semibold text-red-700"
        >
          {words.start_over}
        </button>
      </section>
    </>
  );
}

/** "Learn how" and "Who can help" links under a next step. */
function StepHelp({
  item,
  lessons,
  programmes,
  words,
}: {
  item: Parameters<typeof helpForItem>[0];
  lessons: Lesson[];
  programmes: SupportProgramme[];
  words: LearnWords;
}) {
  const { lesson, support } = helpForItem(item, lessons, programmes);
  if (!lesson && !support) return null;
  return (
    <span className="mt-2 flex flex-col gap-1 text-sm">
      {lesson && (
        <Link href={`/learn/${lesson.id}`} className="font-semibold text-brand underline underline-offset-4">
          {fill(words.learn_how, { n: lesson.minutes })}
        </Link>
      )}
      {support && (
        <Link href={`/help#help-${support.id}`} className="text-brand underline underline-offset-4">
          {fill(words.who_can_help, { name: support.name })}
        </Link>
      )}
    </span>
  );
}
