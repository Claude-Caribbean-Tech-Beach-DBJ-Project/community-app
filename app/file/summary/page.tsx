import type { Metadata } from "next";
import LenderSummary from "@/components/LenderSummary";
import { ScreenShell } from "@/components/ui";
import { financialsContent, lessonTitles, questions, readiness, site } from "@/lib/content";

export const metadata: Metadata = { title: `${site.summary.title} · ${site.name}` };

export default function SummaryPage() {
  return (
    <ScreenShell>
      <LenderSummary
        questions={questions.questions}
        readiness={readiness}
        words={site.summary}
        ui={site.ui}
        lessonTitles={lessonTitles}
        financials={financialsContent}
      />
    </ScreenShell>
  );
}
