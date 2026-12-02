import type { Metadata } from "next";
import Link from "next/link";
import LendersDirectory from "@/components/LendersDirectory";
import { Disclaimer, ScreenShell } from "@/components/ui";
import { lenders, optionsWords, programmes, site } from "@/lib/content";

export const metadata: Metadata = { title: `${optionsWords.lenders_page.title} · ${site.name}` };

export default function LendersPage() {
  return (
    <ScreenShell>
      <Link href="/options" className="min-h-11 font-semibold text-brand">
        ← {optionsWords.title}
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold leading-tight">{optionsWords.lenders_page.title}</h1>
      <p className="mt-2 leading-relaxed text-muted">{optionsWords.lenders_page.intro}</p>
      <LendersDirectory lenders={lenders} programmes={programmes.programmes} words={optionsWords} />
      <div className="mt-10">
        <Disclaimer text={site.disclaimer} />
      </div>
    </ScreenShell>
  );
}
