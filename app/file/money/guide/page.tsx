import type { Metadata } from "next";
import MoneyGuide from "@/components/MoneyGuide";
import { financialsContent, site } from "@/lib/content";

export const metadata: Metadata = { title: `${financialsContent.title} · ${site.name}` };

export default function MoneyGuidePage() {
  return (
    <MoneyGuide
      content={financialsContent}
      ui={site.ui}
      coach={{ label: site.coach.ask_about_button, template: site.coach.ask_about }}
    />
  );
}
