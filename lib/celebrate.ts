"use client";
// Small celebrations ("Proof added!"). Any screen calls celebrate(); <CelebrateHost> in the layout shows it.
import { useSyncExternalStore } from "react";

export type CelebrationKind = "proof" | "lesson" | "money" | "summary" | "section" | "option";
export type Celebration = { id: number; kind: CelebrationKind; detail?: string } | null;

let current: Celebration = null;
let nextId = 1;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();
const shownOnce = new Set<CelebrationKind>();

function emit() {
  listeners.forEach((l) => l());
}

/** Show a celebration for a moment. `once` = only the first time this visit (e.g. opening the summary). */
export function celebrate(kind: CelebrationKind, detail?: string, once = false) {
  if (once && shownOnce.has(kind)) return;
  shownOnce.add(kind);
  current = { id: nextId++, kind, detail };
  emit();
  clearTimeout(timer);
  timer = setTimeout(() => {
    current = null;
    emit();
  }, 2600);
}

export function useCelebration(): Celebration {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
    () => null,
  );
}
