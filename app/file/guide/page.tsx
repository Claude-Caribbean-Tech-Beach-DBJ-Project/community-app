import type { Metadata } from "next";
import GuidedChecklist from "@/components/GuidedChecklist";
import { readiness, site } from "@/lib/content";

export const metadata: Metadata = { title: `${site.file.title} · ${site.name}` };

export default function GuidePage() {
  return (
    <GuidedChecklist
      readiness={readiness}
      words={site.file}
      ui={site.ui}
      coach={{ label: site.coach.ask_about_button, template: site.coach.ask_about }}
    />
  );
}
