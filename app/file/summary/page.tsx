import type { Metadata } from "next";
import LenderSummary from "@/components/LenderSummary";
import { ScreenShell } from "@/components/ui";
import { financialsContent, lessonTitles, optionsWords, programmes, questions, readiness, site } from "@/lib/content";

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
        programmes={[...programmes.programmes, ...programmes.grants]}
        optionWords={{ title: optionsWords.summary_title, terms: optionsWords.summary_terms, source: optionsWords.source }}
      />
    </ScreenShell>
  );
}
