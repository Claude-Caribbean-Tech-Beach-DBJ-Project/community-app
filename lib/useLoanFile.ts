"use client";
// One shared copy of the loan-ready file for every screen, saved on the phone on every change.
// Shared (not per-screen) because Next.js keeps earlier screens alive in the background:
// a per-screen copy could go stale and overwrite newer answers.
import { useSyncExternalStore } from "react";
import {
  addProof as storeProof,
  askToKeepData,
  clearEverything,
  emptyFile,
  loadFile,
  loadProofs,
  removeProof as deleteProof,
  saveFile,
  type Proof,
} from "./storage";
import { emptyFinancials, type Financials } from "./financials";
import type { ItemChoice, LoanReadyFile } from "./types";

type Snapshot = {
  /** null while the file is being opened. */
  file: LoanReadyFile | null;
  proofs: Proof[];
  /** false if this browser can't store anything (e.g. some private-browsing modes). */
  canSave: boolean;
};

const initial: Snapshot = { file: null, proofs: [], canSave: true };
let snapshot: Snapshot = initial;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function set(next: Partial<Snapshot>) {
  snapshot = { ...snapshot, ...next };
  listeners.forEach((l) => l());
}

function ensureLoaded() {
  if (loading) return;
  loading = Promise.all([loadFile(), loadProofs()])
    .then(([file, proofs]) => {
      set({ file, proofs });
      void askToKeepData();
    })
    .catch(() => set({ file: emptyFile(), canSave: false }));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  ensureLoaded();
  return () => listeners.delete(listener);
}

function updateFile(change: (f: LoanReadyFile) => LoanReadyFile) {
  const next = change(snapshot.file ?? emptyFile());
  set({ file: next });
  if (snapshot.canSave) void saveFile(next).catch(() => set({ canSave: false }));
}

const actions = {
  setAnswer(questionId: string, answerId: string) {
    updateFile((f) => ({ ...f, answers: { ...f.answers, [questionId]: answerId } }));
  },
  setItem(itemId: string, choice: ItemChoice) {
    updateFile((f) => ({ ...f, items: { ...f.items, [itemId]: choice } }));
  },
  /** Change the draft financials (starting from empty if there are none yet). */
  updateFinancials(change: (f: Financials) => Financials) {
    updateFile((f) => ({ ...f, financials: change(f.financials ?? emptyFinancials()) }));
  },
  /** "This is the one I'll ask about" (undefined clears it). */
  chooseOption(id: string | undefined) {
    updateFile((f) => ({ ...f, option: id }));
  },
  markLessonDone(lessonId: string) {
    updateFile((f) => ({ ...f, lessons: [...new Set([...(f.lessons ?? []), lessonId])] }));
  },
  async addProof(itemId: string, picked: File) {
    const proof = await storeProof(itemId, picked);
    set({ proofs: [...snapshot.proofs, proof] });
  },
  async removeProof(proofId: string) {
    await deleteProof(proofId);
    set({ proofs: snapshot.proofs.filter((p) => p.id !== proofId) });
  },
  async startOver() {
    if (snapshot.canSave) await clearEverything();
    set({ file: emptyFile(), proofs: [] });
  },
};

/**
 * A question waiting for the coach (from an "Ask the coach about this" button).
 * Kept in memory only: never saved, never put in the web address.
 */
let coachDraft = "";
export function setCoachDraft(text: string) {
  coachDraft = text;
}
/** Read the waiting question once, then clear it. */
export function takeCoachDraft(): string {
  const text = coachDraft;
  coachDraft = "";
  return text;
}

/** An example rate and term for My money's payment check (from "Try this payment"). Memory only. */
let paymentExample: { rate: number; years: number } | null = null;
export function setPaymentExample(example: { rate: number; years: number }) {
  paymentExample = example;
}
export function takePaymentExample() {
  const e = paymentExample;
  paymentExample = null;
  return e;
}

export type LoanFileState = Snapshot & typeof actions;

export function useLoanFile(): LoanFileState {
  const state = useSyncExternalStore(subscribe, () => snapshot, () => initial);
  return { ...state, ...actions };
}

/** How many proof files each checklist item has. */
export function countProofs(proofs: Proof[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const p of proofs) counts[p.itemId] = (counts[p.itemId] ?? 0) + 1;
  return counts;
}
