// Keeps the loan-ready file on the phone, in the browser's own database (IndexedDB).
// Nothing here talks to a server. Browser-only: import from client components.
import type { LoanReadyFile } from "./types";

const DB_NAME = "loan-ready-file";
const DB_VERSION = 1;
const FILE_STORE = "file";
const PROOF_STORE = "proofs";
const FILE_KEY = "current";

export const MAX_PROOF_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_IMAGE_SIDE = 1600;

export type Proof = {
  id: string;
  itemId: string;
  name: string;
  type: string;
  blob: Blob;
  addedAt: string;
};

export const emptyFile = (): LoanReadyFile => ({ answers: {}, items: {} });

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("no-indexeddb"));
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(FILE_STORE)) db.createObjectStore(FILE_STORE);
      if (!db.objectStoreNames.contains(PROOF_STORE)) db.createObjectStore(PROOF_STORE, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Run one transaction and resolve when it has been written. */
async function withStore<T>(
  store: string,
  mode: IDBTransactionMode,
  run: (s: IDBObjectStore) => IDBRequest<T> | void,
): Promise<T | undefined> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const request = run(tx.objectStore(store));
    tx.oncomplete = () => {
      db.close();
      resolve(request ? request.result : undefined);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

/** Ask the browser not to clear our data when the phone runs low on space. */
export async function askToKeepData(): Promise<void> {
  try {
    await navigator.storage?.persist?.();
  } catch {
    // Not supported on some browsers; the file still saves.
  }
}

export async function loadFile(): Promise<LoanReadyFile> {
  const saved = await withStore<LoanReadyFile>(FILE_STORE, "readonly", (s) => s.get(FILE_KEY));
  return { ...emptyFile(), ...saved };
}

export async function saveFile(file: LoanReadyFile): Promise<void> {
  await withStore(FILE_STORE, "readwrite", (s) => s.put(file, FILE_KEY));
}

export async function loadProofs(): Promise<Proof[]> {
  const all = await withStore<Proof[]>(PROOF_STORE, "readonly", (s) => s.getAll());
  return (all ?? []).sort((a, b) => a.addedAt.localeCompare(b.addedAt));
}

/** Shrink a photo so it takes little space on the phone. Other files are kept as they are. */
async function shrinkImage(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.8));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file; // An image type this browser can't draw: keep the original.
  }
}

export class ProofTooBigError extends Error {}

export async function addProof(itemId: string, file: File): Promise<Proof> {
  const blob = await shrinkImage(file);
  if (blob.size > MAX_PROOF_BYTES) throw new ProofTooBigError();
  const proof: Proof = {
    id: crypto.randomUUID(),
    itemId,
    name: file.name,
    type: blob.type || file.type,
    blob,
    addedAt: new Date().toISOString(),
  };
  await withStore(PROOF_STORE, "readwrite", (s) => s.put(proof));
  return proof;
}

export async function removeProof(id: string): Promise<void> {
  await withStore(PROOF_STORE, "readwrite", (s) => s.delete(id));
}

/** "Start over": delete the answers, the checklist and every photo. */
export async function clearEverything(): Promise<void> {
  await withStore(FILE_STORE, "readwrite", (s) => s.clear());
  await withStore(PROOF_STORE, "readwrite", (s) => s.clear());
}
