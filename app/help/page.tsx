import type { Metadata } from "next";
import Link from "next/link";
import HelpDirectory from "@/components/HelpDirectory";
import { Disclaimer, ScreenShell } from "@/components/ui";
import { readiness, site, support } from "@/lib/content";

export const metadata: Metadata = { title: `${site.help.title} · ${site.name}` };

export default function HelpPage() {
  return (
    <ScreenShell>
      <Link href="/" className="text-sm font-semibold uppercase tracking-wide text-brand">
        {site.name}
      </Link>
      <h1 className="mt-3 text-3xl font-bold leading-tight">{site.help.title}</h1>
      <p className="mt-2 leading-relaxed text-muted">{site.help.intro}</p>
      <HelpDirectory support={support} groups={readiness.groups} words={site.help} />
      <div className="mt-10">
        <Disclaimer text={site.disclaimer} />
      </div>
    </ScreenShell>
  );
}
