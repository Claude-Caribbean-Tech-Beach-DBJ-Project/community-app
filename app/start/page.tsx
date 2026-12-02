import type { Metadata } from "next";
import Questions from "@/components/Questions";
import { parishes, questions, site } from "@/lib/content";

export const metadata: Metadata = { title: `${site.file.title} · ${site.name}` };

export default function StartPage() {
  return (
    <Questions
      questions={questions.questions}
      parishes={parishes}
      ui={site.ui}
      doneHref="/file/guide"
    />
  );
}
