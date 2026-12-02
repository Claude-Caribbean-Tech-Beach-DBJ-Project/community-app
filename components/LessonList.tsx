"use client";
// The list of short lessons, with the ones that fit this owner's gaps first.
import Link from "next/link";
import type { LearnWords } from "@/lib/content";
import { visibleItems, fill } from "@/lib/readiness";
import { neededTopics, recommendLessons } from "@/lib/recommend";
import type { ChecklistGroup, Lesson } from "@/lib/types";
import { countProofs, useLoanFile } from "@/lib/useLoanFile";

type Props = { lessons: Lesson[]; groups: ChecklistGroup[]; words: LearnWords };

export default function LessonList({ lessons, groups, words }: Props) {
  const { file, proofs } = useLoanFile();
  const done = file?.lessons ?? [];
  const started = file !== null && Object.keys(file.answers).length > 0;
  const recommended = started
    ? recommendLessons(lessons, neededTopics(visibleItems(groups, file.answers), file, countProofs(proofs)), done)
    : [];

  return (
    <>
      {recommended.length > 0 && (
        <section className="mt-6">
          <h2 className="text-xl font-bold">{words.recommended}</h2>
          <LessonLinks lessons={recommended} done={done} words={words} />
        </section>
      )}
      <section className="mt-8">
        <h2 className="text-xl font-bold">{words.all}</h2>
        <LessonLinks lessons={lessons} done={done} words={words} />
      </section>
    </>
  );
}

function LessonLinks({ lessons, done, words }: { lessons: Lesson[]; done: string[]; words: LearnWords }) {
  return (
    <ul className="mt-3 flex flex-col gap-3">
      {lessons.map((l) => (
        <li key={l.id}>
          <Link
            href={`/learn/${l.id}`}
            className="flex min-h-14 items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 ring-1 ring-black/10"
          >
            <span className="font-semibold leading-snug">{l.title}</span>
            <span className="shrink-0 text-sm text-muted">
              {done.includes(l.id) ? (
                <span className="rounded-full bg-brand px-2 py-0.5 font-semibold text-white">✓ {words.done_badge}</span>
              ) : (
                fill(words.minutes, { n: l.minutes })
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
