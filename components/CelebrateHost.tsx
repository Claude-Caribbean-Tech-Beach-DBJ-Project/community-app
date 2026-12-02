"use client";
// Shows the current celebration: a burst of colour and a warm line (no burst if the phone asks for less motion).
import { useCelebration, type CelebrationKind } from "@/lib/celebrate";
import { CheckIcon } from "./icons";

type Props = { words: Record<CelebrationKind, string> };

const COLOURS = ["var(--gold)", "var(--coral)", "var(--brand-light)", "var(--gold)", "var(--brand)", "var(--coral)"];

export default function CelebrateHost({ words }: Props) {
  const c = useCelebration();
  if (!c) return null;

  return (
    <div
      key={c.id}
      role="status"
      aria-live="polite"
      className="no-print pointer-events-none fixed inset-x-0 top-6 z-50 flex justify-center px-5"
    >
      <div className="pop card relative flex max-w-sm items-center gap-3 px-5 py-4">
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-white">
          <CheckIcon size={22} />
          {Array.from({ length: 12 }, (_, i) => {
            const angle = (i / 12) * Math.PI * 2;
            return (
              <span
                key={i}
                className="burst-dot absolute left-1/2 top-1/2 h-2 w-2 rounded-full"
                style={
                  {
                    background: COLOURS[i % COLOURS.length],
                    "--dx": `${Math.cos(angle) * 46}px`,
                    "--dy": `${Math.sin(angle) * 46}px`,
                  } as React.CSSProperties
                }
              />
            );
          })}
        </span>
        <p className="font-semibold leading-snug">
          {words[c.kind]}
          {c.detail && <span className="block text-sm font-normal text-muted">{c.detail}</span>}
        </p>
      </div>
    </div>
  );
}
