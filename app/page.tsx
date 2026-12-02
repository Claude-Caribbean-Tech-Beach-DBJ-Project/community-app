import { site } from "@/lib/content";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 py-8">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand">
        {site.name}
      </p>

      <h1 className="mt-3 text-3xl font-bold leading-tight">
        {site.home.headline}
      </h1>

      <p className="mt-4 text-lg leading-relaxed">{site.home.intro}</p>

      <div className="mt-8">
        <button
          type="button"
          disabled
          className="w-full rounded-xl bg-brand px-6 py-4 text-lg font-semibold text-white opacity-60"
        >
          {site.home.start_button}
        </button>
        <p className="mt-2 text-center text-sm text-muted">
          {site.home.coming_soon}
        </p>
      </div>

      <p className="mt-8 text-sm leading-relaxed text-muted">{site.privacy}</p>

      <footer className="mt-auto border-t border-black/10 pt-6">
        <p className="text-sm leading-relaxed text-muted">{site.disclaimer}</p>
      </footer>
    </main>
  );
}
