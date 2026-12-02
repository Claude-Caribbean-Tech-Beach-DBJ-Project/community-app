import type { Metadata } from "next";
import Link from "next/link";
import LessonList from "@/components/LessonList";
import { Disclaimer, ScreenShell } from "@/components/ui";
import { lessons, readiness, site } from "@/lib/content";

export const metadata: Metadata = { title: `${site.learn.title} · ${site.name}` };

export default function LearnPage() {
  return (
    <ScreenShell>
      <Link href="/" className="text-sm font-semibold uppercase tracking-wide text-brand">
        {site.name}
      </Link>
      <h1 className="mt-3 text-3xl font-bold leading-tight">{site.learn.title}</h1>
      <p className="mt-2 leading-relaxed text-muted">{site.learn.intro}</p>
      <LessonList lessons={lessons.lessons} groups={readiness.groups} words={site.learn} />
      <Link href="/help" className="mt-8 min-h-11 font-semibold text-brand underline underline-offset-4">
        {site.help.home_link} →
      </Link>
      <div className="mt-10">
        <Disclaimer text={site.disclaimer} />
      </div>
    </ScreenShell>
  );
}
