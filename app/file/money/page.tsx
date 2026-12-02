import type { Metadata } from "next";
import Link from "next/link";
import MoneyResults from "@/components/MoneyResults";
import { Disclaimer, ScreenShell } from "@/components/ui";
import { financialsContent, site } from "@/lib/content";

export const metadata: Metadata = { title: `${financialsContent.title} · ${site.name}` };

export default function MoneyPage() {
  return (
    <ScreenShell>
      <Link href="/file" className="min-h-11 font-semibold text-brand">
        ← {site.summary.back}
      </Link>
      <h1 className="mt-3 text-3xl font-bold leading-tight">{financialsContent.title}</h1>
      <MoneyResults content={financialsContent} ui={site.ui} coachLabel={site.coach.ask_about_button} />
      <div className="mt-10">
        <Disclaimer text={site.disclaimer} />
      </div>
    </ScreenShell>
  );
}
