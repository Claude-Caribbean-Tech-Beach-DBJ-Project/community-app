import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import LessonCheck from "@/components/LessonCheck";
import { Disclaimer, ScreenShell } from "@/components/ui";
import { lessons, site } from "@/lib/content";
import { fill } from "@/lib/readiness";

export function generateStaticParams() {
  return lessons.lessons.map((l) => ({ id: l.id }));
}

const find = (id: string) => lessons.lessons.find((l) => l.id === id);

export async function generateMetadata({ params }: PageProps<"/learn/[id]">): Promise<Metadata> {
  const lesson = find((await params).id);
  return { title: lesson ? `${lesson.title} · ${site.name}` : site.name };
}

export default function LessonPage({ params }: PageProps<"/learn/[id]">) {
  return (
    <ScreenShell>
      <Link href="/learn" className="min-h-11 font-semibold text-brand">
        ← {site.learn.back}
      </Link>
      {/* The lesson depends on the address, so it sits in its own boundary (keeps navigation instant). */}
      <Suspense fallback={<p className="mt-6 text-muted">{site.ui.loading}</p>}>
        <LessonBody params={params} />
      </Suspense>
      <div className="mt-10">
        <Disclaimer text={site.disclaimer} />
      </div>
    </ScreenShell>
  );
}

async function LessonBody({ params }: { params: PageProps<"/learn/[id]">["params"] }) {
  const lesson = find((await params).id);
  if (!lesson) notFound();
  const words = site.learn;

  return (
    <>
      <p className="mt-4 text-sm text-muted">{fill(words.minutes, { n: lesson.minutes })}</p>
      <h1 className="mt-1 text-3xl font-bold leading-tight">{lesson.title}</h1>

      <div className="mt-5 flex flex-col gap-4 text-lg leading-relaxed">
        {lesson.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      <section className="mt-6 rounded-2xl bg-brand/5 p-5">
        <h2 className="font-bold">{words.key_points}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 leading-relaxed">
          {lesson.key_points.map((k) => (
            <li key={k}>{k}</li>
          ))}
        </ul>
      </section>

      {lesson.watch && (
        <a
          href={lesson.watch}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 block min-h-11 font-semibold text-brand underline underline-offset-4"
        >
          {words.watch} ↗
        </a>
      )}

      <LessonCheck lesson={lesson} words={words} />

      <Link
        href="/coach"
        className="mt-4 flex min-h-12 items-center justify-center rounded-xl bg-brand/10 px-6 font-semibold text-brand"
      >
        {site.coach.open_button} →
      </Link>

      <section className="mt-6 text-sm text-muted">
        <h2 className="font-semibold">{words.sources}</h2>
        <ul className="mt-1 space-y-1 break-all">
          {lesson.sources.map((s) => (
            <li key={s}>
              <a href={s} target="_blank" rel="noopener noreferrer" className="underline">
                {s}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
