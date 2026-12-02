"use client";
// The first questions about the business, one per screen. Answers are saved on the phone as they're tapped.
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { UiWords } from "@/lib/content";
import { fill } from "@/lib/readiness";
import type { Choice, Question } from "@/lib/types";
import { useLoanFile } from "@/lib/useLoanFile";
import { Notice, ScreenShell } from "./ui";

type Props = {
  questions: Question[];
  parishes: string[];
  ui: UiWords;
  /** Where to go after the last question. */
  doneHref: string;
};

export default function Questions({ questions, parishes, ui, doneHref }: Props) {
  const router = useRouter();
  const { file, canSave, setAnswer } = useLoanFile();
  // null = not moved yet: open at the first unanswered question (or the first, if all are answered).
  const [moved, setMoved] = useState<number | null>(null);

  if (!file) return <ScreenShell><p className="text-muted">{ui.loading}</p></ScreenShell>;

  const firstOpen = questions.findIndex((q) => file.answers[q.id] === undefined);
  const index = moved ?? Math.max(0, firstOpen);
  const setIndex = (i: number) => {
    setMoved(i);
    window.scrollTo(0, 0);
  };

  const question = questions[index];
  const choices: Choice[] =
    question.type === "parish" ? parishes.map((p) => ({ id: p, label: p })) : (question.choices ?? []);
  const selected = file.answers[question.id];
  const isLast = index === questions.length - 1;

  const goNext = () => (isLast ? router.push(doneHref) : setIndex(index + 1));
  const choose = (id: string) => {
    setAnswer(question.id, id);
    goNext();
  };

  return (
    <ScreenShell>
      {!canSave && <Notice>{ui.storage_unavailable}</Notice>}

      <div className="h-2 overflow-hidden rounded-full bg-black/10" aria-hidden="true">
        <div
          className="h-full rounded-full bg-gold transition-all duration-500"
          style={{ width: `${((index + 1) / questions.length) * 100}%` }}
        />
      </div>
      <p className="mt-3 text-sm font-medium text-muted">
        {fill(ui.question_count, { n: index + 1, total: questions.length })}
      </p>
      <h1 key={index} className="rise-in mt-2 text-2xl font-bold leading-snug">{question.ask}</h1>
      {question.help && <p className="mt-2 text-muted">{question.help}</p>}

      <div className="mt-6 flex flex-col gap-3">
        {choices.map((choice) => (
          <button
            key={choice.id}
            type="button"
            onClick={() => choose(choice.id)}
            aria-pressed={selected === choice.id}
            className={`min-h-14 rounded-xl border-2 px-4 py-3 text-left text-lg font-medium transition-colors ${
              selected === choice.id
                ? "border-brand bg-brand text-white"
                : "border-black/15 bg-white active:border-brand"
            }`}
          >
            {choice.label}
          </button>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => (index === 0 ? router.push("/") : setIndex(index - 1))}
          className="min-h-12 rounded-xl px-4 text-lg font-medium text-brand underline-offset-4 hover:underline"
        >
          ← {ui.back}
        </button>
        {selected !== undefined && (
          <button
            type="button"
            onClick={goNext}
            className="min-h-12 rounded-xl bg-brand px-6 text-lg font-semibold text-white"
          >
            {ui.next} →
          </button>
        )}
      </div>
    </ScreenShell>
  );
}
