import type { Metadata } from "next";
import FileOverview from "@/components/FileOverview";
import { Disclaimer, ScreenShell } from "@/components/ui";
import { financialsContent, lessons, optionsWords, readiness, site, support } from "@/lib/content";

export const metadata: Metadata = { title: `${site.file.title} · ${site.name}` };

export default function FilePage() {
  return (
    <ScreenShell>
      <h1 className="text-3xl font-bold leading-tight">{site.file.title}</h1>
      <p className="mt-2 leading-relaxed text-muted">{readiness.intro}</p>
      <FileOverview readiness={readiness} words={site.file} ui={site.ui} howItWorks={site.how_it_works}
        summaryButton={site.summary.open_button}
        coachButton={site.coach.open_button}
        coachAsk={{ label: site.coach.ask_about_button, template: site.coach.ask_about }}
        optionsCard={{
          title: optionsWords.file_card_title,
          text: optionsWords.file_card_text,
          button: optionsWords.file_card_button,
        }}
        moneyCard={{
          title: financialsContent.title,
          text: financialsContent.card_text,
          start: financialsContent.card_start,
          open: financialsContent.card_continue,
        }}
        lessons={lessons.lessons}
        programmes={support.programmes}
        learnWords={site.learn}
      />
      <div className="mt-10">
        <Disclaimer text={site.disclaimer} />
      </div>
    </ScreenShell>
  );
}
