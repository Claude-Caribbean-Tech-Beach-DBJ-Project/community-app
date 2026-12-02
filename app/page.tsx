import Link from "next/link";
import HeroArt from "@/components/HeroArt";
import HomeStart from "@/components/HomeStart";
import { BookIcon, ChartIcon, ChatIcon, FolderIcon, TargetIcon } from "@/components/icons";
import { Disclaimer, ScreenShell } from "@/components/ui";
import { site } from "@/lib/content";

const featureIcons = { file: FolderIcon, options: TargetIcon, money: ChartIcon, learn: BookIcon, coach: ChatIcon };
const featureColours = {
  file: "bg-brand text-white",
  options: "bg-coral-dark text-white",
  money: "bg-gold text-white",
  learn: "bg-coral text-white",
  coach: "bg-brand-light text-white",
};

export default function Home() {
  const home = site.home;
  return (
    <ScreenShell>
      <p className="text-sm font-bold uppercase tracking-wide text-brand">{site.name}</p>

      <section className="card rise-in mt-3 overflow-hidden">
        <HeroArt />
        <div className="p-5">
          <p className="inline-block rounded-full bg-gold/20 px-3 py-1 text-xs font-semibold text-gold-dark">{home.badge}</p>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight">{home.headline}</h1>
          <p className="mt-3 text-lg leading-relaxed">{home.intro}</p>
          <div className="mt-5">
            <HomeStart startLabel={home.start_button} continueLabel={home.continue_button} />
            <p className="mt-2 text-center text-sm text-muted">{home.time}</p>
          </div>
        </div>
      </section>

      <h2 className="mt-8 text-xl font-bold">{home.features_title}</h2>
      <ul className="mt-3 grid grid-cols-2 gap-3">
        {home.features.map((f, i) => {
          const Icon = featureIcons[f.icon];
          return (
            <li
              key={f.href}
              className={`rise-in ${i === home.features.length - 1 && home.features.length % 2 === 1 ? "col-span-2" : ""}`}
              style={{ animationDelay: `${80 + i * 60}ms` }}
            >
              <Link href={f.href} className="card flex h-full flex-col gap-2 p-4 active:scale-[0.98]">
                <span className={`flex h-10 w-10 items-center justify-center rounded-full ${featureColours[f.icon]}`}>
                  <Icon size={22} />
                </span>
                <span className="font-bold leading-snug">{f.title}</span>
                <span className="text-sm leading-snug text-muted">{f.text}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <Link href="/help" className="mt-6 min-h-11 font-semibold text-brand underline underline-offset-4">
        {site.help.home_link} →
      </Link>

      <p className="mt-6 text-sm leading-relaxed text-muted">{site.privacy}</p>

      <Disclaimer text={site.disclaimer} />
    </ScreenShell>
  );
}
