import type { Metadata } from "next";
import Link from "next/link";
import Coach from "@/components/Coach";
import { ScreenShell } from "@/components/ui";
import { dbjContact, site } from "@/lib/content";

export const metadata: Metadata = { title: `${site.coach.title} · ${site.name}` };

export default function CoachPage() {
  return (
    <ScreenShell>
      <Link href="/file" className="min-h-11 font-semibold text-brand">
        ← {site.summary.back}
      </Link>
      <h1 className="mt-3 text-3xl font-bold leading-tight">{site.coach.title}</h1>
      <p className="mt-2 leading-relaxed text-muted">{site.coach.intro}</p>
      <Coach words={site.coach} dbj={dbjContact} />
    </ScreenShell>
  );
}
