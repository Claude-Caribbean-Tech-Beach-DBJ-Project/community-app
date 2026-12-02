import HomeStart from "@/components/HomeStart";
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

      <p className="mt-8 text-sm leading-relaxed text-muted">{site.privacy}</p>

      <Disclaimer text={site.disclaimer} />
    </ScreenShell>
  );
}
