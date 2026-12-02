// Small shared layout pieces, so every screen looks the same at phone width.
import type { ReactNode } from "react";

export function ScreenShell({ children }: { children: ReactNode }) {
  return <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 py-6">{children}</main>;
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <p className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-relaxed">
      {children}
    </p>
  );
}

export function Disclaimer({ text }: { text: string }) {
  return (
    <footer className="mt-auto border-t border-black/10 pt-6">
      <p className="text-sm leading-relaxed text-muted">{text}</p>
    </footer>
  );
}
