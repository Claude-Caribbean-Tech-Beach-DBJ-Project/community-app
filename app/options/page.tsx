import type { Metadata } from "next";
import Link from "next/link";
import OptionsView from "@/components/OptionsView";
import { Disclaimer, ScreenShell } from "@/components/ui";
import { collateral, lenders, optionsWords, programmes, questions, readiness, site } from "@/lib/content";

export const metadata: Metadata = { title: `${optionsWords.title} · ${site.name}` };

export default function OptionsPage() {
  return (
    <ScreenShell>
      <Link href="/file" className="min-h-11 font-semibold text-brand">
        ← {site.summary.back}
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold leading-tight">{optionsWords.title}</h1>
      <p className="mt-2 leading-relaxed text-muted">{optionsWords.intro}</p>
      <OptionsView
        programmes={programmes}
        lenders={lenders}
        collateral={collateral}
        checklist={readiness.groups.flatMap((g) => g.items)}
        questions={questions.questions}
        words={optionsWords}
        ui={site.ui}
        coachLabel={site.coach.ask_about_button}
      />
      <div className="mt-10">
        <Disclaimer text={site.disclaimer} />
      </div>
    </ScreenShell>
  );
}
