"use client";
// The coach-style walk-through: one checklist item per screen, with a short intro for each
// section and an encouraging line at the end of it. All wording comes from content/.
import Link from "next/link";
import { useMemo, useState } from "react";
import { celebrate } from "@/lib/celebrate";
import type { FileWords, UiWords } from "@/lib/content";
import { fill, progress, visibleGroups } from "@/lib/readiness";
import type { ChecklistGroup, ChecklistItem, ReadinessContent } from "@/lib/types";
import { countProofs, useLoanFile } from "@/lib/useLoanFile";
import AskCoach from "./AskCoach";
import { CheckIcon, groupIcons } from "./icons";
import ItemAnswer from "./ItemAnswer";
import { Notice, ScreenShell } from "./ui";

type Screen =
  | { kind: "start" }
  | { kind: "item"; group: ChecklistGroup; item: ChecklistItem; firstInGroup: boolean; n: number }
  | { kind: "group_done"; group: ChecklistGroup }
  | { kind: "finish" };

type Props = {
  readiness: ReadinessContent;
  words: FileWords;
  ui: UiWords;
  coach: { label: string; template: string };
};

export default function GuidedChecklist({ readiness, words, ui, coach }: Props) {
  const loan = useLoanFile();
  const { file, proofs } = loan;
  const [moved, setMoved] = useState<number | null>(null);

  const groups = useMemo(
    () => (file ? visibleGroups(readiness.groups, file.answers) : []),
    [file, readiness.groups],
  );
  const screens = useMemo(() => buildScreens(groups), [groups]);
  const totalItems = groups.reduce((sum, g) => sum + g.items.length, 0);

  if (!file) return <ScreenShell><p className="text-muted">{ui.loading}</p></ScreenShell>;

  // Open at the first item they haven't answered; if they've answered everything (or nothing), at the start.
  const firstOpen = screens.findIndex((s) => s.kind === "item" && file.items[s.item.id] === undefined);
  const anyAnswered = screens.some((s) => s.kind === "item" && file.items[s.item.id] !== undefined);
  const pos = Math.min(moved ?? (anyAnswered && firstOpen > 0 ? firstOpen : 0), screens.length - 1);
  const screen = screens[pos];
  const proofCounts = countProofs(proofs);

  const go = (to: number) => {
    const target = Math.max(0, Math.min(to, screens.length - 1));
    setMoved(target);
    window.scrollTo(0, 0);
    // Moving forward onto a "section done" screen earns a small celebration.
    if (target > pos && screens[target]?.kind === "group_done") celebrate("section");
  };
  const next = () => go(pos + 1);

  const backButton = pos > 0 && (
    <button
      type="button"
      onClick={() => go(pos - 1)}
      className="min-h-12 rounded-xl px-2 text-lg font-medium text-brand"
    >
      ← {ui.back}
    </button>
  );
  const primary = (label: string, onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      className="min-h-12 rounded-xl bg-brand px-6 text-lg font-semibold text-white"
    >
      {label} →
    </button>
  );

  return (
    <ScreenShell>
      {!loan.canSave && <Notice>{ui.storage_unavailable}</Notice>}
      <p className="text-sm font-semibold uppercase tracking-wide text-brand">{words.title}</p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/10" aria-hidden="true">
        <div
          className="h-full rounded-full bg-gold transition-all duration-500"
          style={{ width: `${(pos / Math.max(1, screens.length - 1)) * 100}%` }}
        />
      </div>

      <div key={pos} className="rise-in">

      {screen.kind === "start" && (
        <>
          <p className="mt-4 text-xl leading-relaxed">{readiness.coach.start}</p>
          <div className="mt-8">{primary(ui.begin, next)}</div>
        </>
      )}

      {screen.kind === "item" && (
        <>
          {screen.firstInGroup && (
            <p className="card mt-4 flex items-start gap-3 px-4 py-3 leading-relaxed">
              {(() => {
                const Icon = groupIcons[screen.group.id];
                return Icon ? (
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                    <Icon size={20} />
                  </span>
                ) : null;
              })()}
              <span>{readiness.coach.groups[screen.group.id]?.intro}</span>
            </p>
          )}
          <p className="mt-5 text-sm font-medium text-muted">
            {screen.group.title} · {fill(ui.item_count, { n: screen.n, total: totalItems })}
          </p>
          <h1 className="mt-1 text-2xl font-bold leading-snug">{screen.item.label}</h1>
          <p className="mt-2 leading-relaxed text-muted">{screen.item.why}</p>

          <div className="mt-5">
            <ItemAnswer
              item={screen.item}
              choice={file.items[screen.item.id]}
              proofs={proofs.filter((p) => p.itemId === screen.item.id)}
              readiness={readiness}
              words={words}
              onChoose={(choice, how) => {
                loan.setItem(screen.item.id, choice);
                // "Have it, no proof" moves on; the others stay so they can add a photo or read the next step.
                // Pin this screen, so answering doesn't move the "resume" point out from under them.
                if (how === "no_proof") next();
                else setMoved(pos);
              }}
              onAddProof={(f) => loan.addProof(screen.item.id, f)}
              onRemoveProof={loan.removeProof}
            />
          </div>

          <AskCoach
            className="mt-5"
            label={coach.label}
            question={fill(coach.template, { item: screen.item.label })}
          />

          <div className="mt-8 flex items-center justify-between gap-3">
            {backButton || <span />}
            {file.items[screen.item.id] !== undefined ? (
              primary(ui.next, next)
            ) : (
              <button type="button" onClick={next} className="min-h-12 px-2 text-lg font-medium text-muted">
                {ui.skip}
              </button>
            )}
          </div>
        </>
      )}

      {screen.kind === "group_done" && (
        <>
          <span className="pop mt-8 flex h-16 w-16 items-center justify-center rounded-full bg-gold text-white">
            <CheckIcon size={34} />
          </span>
          <p className="mt-5 text-2xl font-bold leading-snug">
            {readiness.coach.groups[screen.group.id]?.done}
          </p>
          <p className="mt-3 text-lg text-muted">
            {fill(words.group_progress, progress(screen.group.items, file, proofCounts))}
          </p>
          <div className="mt-8 flex items-center justify-between gap-3">
            {backButton || <span />}
            {primary(ui.next, next)}
          </div>
        </>
      )}

      {screen.kind === "finish" && (
        <>
          <span className="pop mt-8 flex h-16 w-16 items-center justify-center rounded-full bg-gold text-white">
            <CheckIcon size={34} />
          </span>
          <p className="mt-5 text-2xl font-bold leading-snug">{readiness.coach.finish}</p>
          <p className="mt-3 text-lg text-muted">
            {fill(words.progress, progress(groups.flatMap((g) => g.items), file, proofCounts))}
          </p>
          <div className="mt-8 flex items-center justify-between gap-3">
            {backButton || <span />}
            <Link
              href="/file"
              className="flex min-h-12 items-center rounded-xl bg-brand px-6 text-lg font-semibold text-white"
            >
              {words.see_file} →
            </Link>
          </div>
        </>
      )}
      </div>
    </ScreenShell>
  );
}

function buildScreens(groups: ChecklistGroup[]): Screen[] {
  const screens: Screen[] = [{ kind: "start" }];
  let n = 0;
  for (const group of groups) {
    group.items.forEach((item, i) => {
      n++;
      screens.push({ kind: "item", group, item, firstInGroup: i === 0, n });
    });
    screens.push({ kind: "group_done", group });
  }
  screens.push({ kind: "finish" });
  return screens;
}
