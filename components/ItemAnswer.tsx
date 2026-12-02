"use client";
// The answer buttons for one checklist item, plus its proof photos/files.
// Used by both the walk-through and My file, so they always behave the same way.
import { useEffect, useRef, useState } from "react";
import { celebrate } from "@/lib/celebrate";
import type { FileWords } from "@/lib/content";
import { canTakeProof, itemStatus } from "@/lib/readiness";
import { ProofTooBigError, type Proof } from "@/lib/storage";
import { CameraIcon, CheckIcon, ClockIcon } from "./icons";
import type { ChecklistItem, ItemChoice, ItemStatus, ReadinessContent } from "@/lib/types";

type Props = {
  item: ChecklistItem;
  choice: ItemChoice | undefined;
  proofs: Proof[];
  readiness: ReadinessContent;
  words: FileWords;
  onChoose: (choice: ItemChoice, how: "with_proof" | "no_proof" | "not_yet") => void;
  onAddProof: (file: File) => Promise<void>;
  onRemoveProof: (proofId: string) => Promise<void>;
};

const badgeStyle: Record<ItemStatus, string> = {
  documented: "bg-brand text-white pop",
  self_reported: "bg-gold/25 text-gold-dark",
  not_yet: "bg-coral/15 text-coral-dark",
  unanswered: "",
};

export function StatusBadge({ status, readiness }: { status: ItemStatus; readiness: ReadinessContent }) {
  if (status === "unanswered") return null;
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${badgeStyle[status]}`}>
      {readiness.labels[status]}
    </span>
  );
}

export default function ItemAnswer({
  item,
  choice,
  proofs,
  readiness,
  words,
  onChoose,
  onAddProof,
  onRemoveProof,
}: Props) {
  const picker = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const takesProof = canTakeProof(item);
  const status = itemStatus(item, choice, proofs.length);
  const pressed = {
    with_proof: choice === "have" && takesProof && proofs.length > 0,
    no_proof: choice === "have" && (!takesProof || proofs.length === 0),
    not_yet: choice === "not_yet",
  };

  async function handlePicked(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0];
    event.target.value = ""; // so the same file can be picked again later
    if (!picked) return;
    setError(null);
    setSaving(true);
    try {
      await onAddProof(picked);
      celebrate("proof");
    } catch (e) {
      setError(e instanceof ProofTooBigError ? words.proof_too_big : words.proof_failed);
    } finally {
      setSaving(false);
    }
  }

  const button = (active: boolean) =>
    `flex min-h-13 w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-base font-medium transition-colors ${
      active ? "border-brand bg-brand text-white" : "border-black/15 bg-white active:border-brand"
    }`;

  return (
    <div>
      <StatusBadge status={status} readiness={readiness} />

      <div className="mt-3 flex flex-col gap-2">
        {takesProof ? (
          <>
            <button
              type="button"
              aria-pressed={pressed.with_proof}
              className={button(pressed.with_proof)}
              onClick={() => {
                onChoose("have", "with_proof");
                picker.current?.click();
              }}
            >
              <CameraIcon size={20} />
              {readiness.answers.have_proof}
            </button>
            <button
              type="button"
              aria-pressed={pressed.no_proof}
              className={button(pressed.no_proof)}
              onClick={() => onChoose("have", "no_proof")}
            >
              <CheckIcon size={20} />
              {readiness.answers.have_no_proof}
            </button>
          </>
        ) : (
          <button
            type="button"
            aria-pressed={pressed.no_proof}
            className={button(pressed.no_proof)}
            onClick={() => onChoose("have", "no_proof")}
          >
            <CheckIcon size={20} />
            {readiness.answers.have_no_photo}
          </button>
        )}
        <button
          type="button"
          aria-pressed={pressed.not_yet}
          className={button(pressed.not_yet)}
          onClick={() => onChoose("not_yet", "not_yet")}
        >
          <ClockIcon size={20} />
          {readiness.answers.not_yet}
        </button>
      </div>

      {!takesProof && <p className="mt-3 text-sm leading-relaxed text-muted">{readiness.no_photo_note}</p>}

      {choice === "not_yet" && (
        <p className="mt-4 rounded-xl bg-white px-4 py-3 leading-relaxed">
          <span className="font-semibold">{readiness.coach.not_yet_lead}</span> {item.next}
        </p>
      )}

      {takesProof && (
        <input
          ref={picker}
          type="file"
          accept="image/*,application/pdf"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={handlePicked}
        />
      )}

      {takesProof && choice === "have" && (proofs.length > 0 || saving || error) && (
        <div className="mt-4">
          <ul className="flex flex-col gap-2">
            {proofs.map((proof) => (
              <li key={proof.id} className="flex items-center gap-3 rounded-xl bg-white p-2">
                <ProofThumb proof={proof} pdfLabel={words.proof_pdf} />
                <span className="min-w-0 flex-1 truncate text-sm">{proof.name}</span>
                <button
                  type="button"
                  className="min-h-11 px-3 text-sm font-medium text-red-700"
                  onClick={() => void onRemoveProof(proof.id)}
                >
                  {words.proof_remove}
                </button>
              </li>
            ))}
          </ul>
          {saving && <p className="mt-2 text-sm text-muted">{words.proof_saving}</p>}
          {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
          {proofs.length > 0 && !saving && (
            <button
              type="button"
              className="mt-2 min-h-11 text-sm font-semibold text-brand underline underline-offset-4"
              onClick={() => picker.current?.click()}
            >
              {words.proof_add_more}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** A small preview of a proof photo, or a file label for a PDF. */
function ProofThumb({ proof, pdfLabel }: { proof: Proof; pdfLabel: string }) {
  const img = useRef<HTMLImageElement>(null);
  const isImage = proof.type.startsWith("image/");

  useEffect(() => {
    if (!isImage || !img.current) return;
    const url = URL.createObjectURL(proof.blob);
    img.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [proof.blob, isImage]);

  if (!isImage) {
    return (
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-black/5 text-xs font-bold">
        {pdfLabel}
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element -- a local photo on the phone, not a web image
  return <img ref={img} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />;
}
