"use client";
// One place for screens to read and change the loan-ready file. Every change is saved on the phone.
import { useCallback, useEffect, useRef, useState } from "react";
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
import type { ItemChoice, LoanReadyFile } from "./types";

export type LoanFileState = {
  /** null while the file is being opened. */
  file: LoanReadyFile | null;
  proofs: Proof[];
  /** false if this browser can't store anything (e.g. some private-browsing modes). */
  canSave: boolean;
  setAnswer: (questionId: string, answerId: string) => void;
  setItem: (itemId: string, choice: ItemChoice) => void;
  addProof: (itemId: string, file: File) => Promise<void>;
  removeProof: (proofId: string) => Promise<void>;
  startOver: () => Promise<void>;
};

export function useLoanFile(): LoanFileState {
  const [file, setFile] = useState<LoanReadyFile | null>(null);
  const [proofs, setProofs] = useState<Proof[]>([]);
  const [canSave, setCanSave] = useState(true);
  const canSaveRef = useRef(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([loadFile(), loadProofs()])
      .then(([f, p]) => {
        if (cancelled) return;
        setFile(f);
        setProofs(p);
        void askToKeepData();
      })
      .catch(() => {
        if (cancelled) return;
        canSaveRef.current = false;
        setCanSave(false);
        setFile(emptyFile());
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const update = useCallback((change: (f: LoanReadyFile) => LoanReadyFile) => {
    setFile((current) => {
      const next = change(current ?? emptyFile());
      if (canSaveRef.current) void saveFile(next).catch(() => setCanSave(false));
      return next;
    });
  }, []);

  const setAnswer = useCallback(
    (questionId: string, answerId: string) =>
      update((f) => ({ ...f, answers: { ...f.answers, [questionId]: answerId } })),
    [update],
  );

  const setItem = useCallback(
    (itemId: string, choice: ItemChoice) =>
      update((f) => ({ ...f, items: { ...f.items, [itemId]: choice } })),
    [update],
  );

  const addProof = useCallback(async (itemId: string, picked: File) => {
    const proof = await storeProof(itemId, picked);
    setProofs((p) => [...p, proof]);
  }, []);

  const removeProof = useCallback(async (proofId: string) => {
    await deleteProof(proofId);
    setProofs((p) => p.filter((x) => x.id !== proofId));
  }, []);

  const startOver = useCallback(async () => {
    if (canSaveRef.current) await clearEverything();
    setFile(emptyFile());
    setProofs([]);
  }, []);

  return { file, proofs, canSave, setAnswer, setItem, addProof, removeProof, startOver };
}

/** How many proof files each checklist item has. */
export function countProofs(proofs: Proof[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const p of proofs) counts[p.itemId] = (counts[p.itemId] ?? 0) + 1;
  return counts;
}
