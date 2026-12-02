"use client";
// A lesson's quick check question and "Mark as done" (saved on the phone).
import { useState } from "react";
import { celebrate } from "@/lib/celebrate";
import type { LearnWords } from "@/lib/content";
import type { Lesson } from "@/lib/types";
import { useLoanFile } from "@/lib/useLoanFile";

type Props = { lesson: Lesson; words: LearnWords };

export default function LessonCheck({ lesson, words }: Props) {
  const { file, markLessonDone } = useLoanFile();
  const [picked, setPicked] = useState<string | null>(null);
  const done = file?.lessons?.includes(lesson.id) ?? false;
  const right = picked === lesson.check.answer;

  return (
    <section className="mt-8 rounded-2xl bg-white p-5 ring-1 ring-black/10">
      <h2 className="text-lg font-bold">{words.check_title}</h2>
      <p className="mt-2 leading-relaxed">{lesson.check.question}</p>
      <div className="mt-4 flex flex-col gap-2">
        {lesson.check.choices.map((c) => {
          const chosen = picked === c.id;
          const style = !chosen
            ? "border-black/15 bg-white"
            : c.id === lesson.check.answer
              ? "border-brand bg-brand text-white"
              : "border-amber-500 bg-amber-50";
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setPicked(c.id)}
              aria-pressed={chosen}
              className={`min-h-12 rounded-xl border-2 px-4 py-3 text-left font-medium ${style}`}
            >
              {c.label}
            </button>
          );
        })}
      </div>
      {picked && (
        <p className="mt-4 leading-relaxed" role="status">
          <span className="font-semibold">{right ? words.right : words.not_quite}</span> {lesson.check.explain}
        </p>
      )}
      <div className="mt-5">
        {done ? (
          <p className="font-semibold text-brand">✓ {words.marked_done}</p>
        ) : (
          <button
            type="button"
            onClick={() => {
              markLessonDone(lesson.id);
              celebrate("lesson");
            }}
            disabled={!right}
            className="min-h-12 w-full rounded-xl bg-brand px-6 text-lg font-semibold text-white disabled:opacity-40"
          >
            {words.mark_done}
          </button>
        )}
      </div>
    </section>
  );
}
