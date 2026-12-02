import HomeStart from "@/components/HomeStart";
import Link from "next/link";
import { Disclaimer, ScreenShell } from "@/components/ui";
import { site } from "@/lib/content";

export default function Home() {
  return (
    <ScreenShell>
      <p className="mt-2 text-sm font-semibold uppercase tracking-wide text-brand">{site.name}</p>

      <h1 className="mt-3 text-3xl font-bold leading-tight">{site.home.headline}</h1>

      <p className="mt-4 text-lg leading-relaxed">{site.home.intro}</p>

      <div className="mt-8">
        <HomeStart startLabel={site.home.start_button} continueLabel={site.home.continue_button} />
        <p className="mt-2 text-center text-sm text-muted">{site.home.time}</p>
      </div>

      <nav className="mt-6 flex flex-col gap-2">
        <Link href="/learn" className="min-h-11 font-semibold text-brand underline underline-offset-4">
          {site.learn.home_link} →
        </Link>
        <Link href="/help" className="min-h-11 font-semibold text-brand underline underline-offset-4">
          {site.help.home_link} →
        </Link>
      </nav>

      <p className="mt-6 text-sm leading-relaxed text-muted">{site.privacy}</p>

      <Disclaimer text={site.disclaimer} />
    </ScreenShell>
  );
}
