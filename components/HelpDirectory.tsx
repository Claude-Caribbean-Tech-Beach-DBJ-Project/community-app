"use client";
// Local help: suggestions for this owner first, then everything, filterable by topic.
import { useState } from "react";
import type { HelpWords } from "@/lib/content";
import { visibleItems } from "@/lib/readiness";
import { neededTopics, recommendSupport, servesParish } from "@/lib/recommend";
import type { ChecklistGroup, SupportContent, SupportProgramme } from "@/lib/types";
import { countProofs, useLoanFile } from "@/lib/useLoanFile";

type Props = { support: SupportContent; groups: ChecklistGroup[]; words: HelpWords };

export default function HelpDirectory({ support, groups, words }: Props) {
  const { file, proofs } = useLoanFile();
  const [topic, setTopic] = useState<string | null>(null);
  const parish = file?.answers.parish;
  const started = file !== null && Object.keys(file.answers).length > 0;
  const recommended = started
    ? recommendSupport(
        support.programmes,
        neededTopics(visibleItems(groups, file.answers), file, countProofs(proofs)),
        parish,
      )
    : [];
  const shown = support.programmes.filter(
    (p) => servesParish(p, parish) && (topic === null || p.topics.includes(topic)),
  );
  const usedTopics = Object.keys(support.topics).filter((t) => support.programmes.some((p) => p.topics.includes(t)));

  const chip = (active: boolean) =>
    `min-h-10 rounded-full border-2 px-3 text-sm font-medium ${
      active ? "border-brand bg-brand text-white" : "border-black/15 bg-white"
    }`;

  return (
    <>
      {recommended.length > 0 && topic === null && (
        <section className="mt-6">
          <h2 className="text-xl font-bold">{words.recommended}</h2>
          <ProgrammeList programmes={recommended} topics={support.topics} words={words} />
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-xl font-bold">{words.all}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={chip(topic === null)} onClick={() => setTopic(null)}>
            {words.filter_all}
          </button>
          {usedTopics.map((t) => (
            <button key={t} type="button" className={chip(topic === t)} onClick={() => setTopic(t)}>
              {support.topics[t]}
            </button>
          ))}
        </div>
        <ProgrammeList programmes={shown} topics={support.topics} words={words} anchors />
      </section>
    </>
  );
}

function ProgrammeList({
  programmes,
  topics,
  words,
  anchors = false,
}: {
  programmes: SupportProgramme[];
  topics: Record<string, string>;
  words: HelpWords;
  /** Only the full list carries link anchors, so ids stay unique. */
  anchors?: boolean;
}) {
  return (
    <ul className="mt-3 flex flex-col gap-3">
      {programmes.map((p) => (
        <li key={p.id} id={anchors ? `help-${p.id}` : undefined} className="scroll-mt-4 rounded-2xl bg-white p-4 ring-1 ring-black/10">
          <h3 className="text-lg font-semibold leading-snug">{p.name}</h3>
          <p className="mt-1 leading-relaxed">{p.helps_with}</p>
          <p className="mt-2 text-sm text-muted">{p.topics.map((t) => topics[t]).join(" · ")}</p>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
            <dt className="font-semibold">{words.cost}</dt>
            <dd>{p.cost}</dd>
            {p.phone && (
              <>
                <dt className="font-semibold">{words.phone}</dt>
                <dd>
                  <a href={`tel:${p.phone.replace(/[^\d+]/g, "")}`} className="underline">
                    {p.phone}
                  </a>
                </dd>
              </>
            )}
            <dt className="font-semibold">{words.website}</dt>
            <dd className="break-all">
              <a href={p.website} target="_blank" rel="noopener noreferrer" className="text-brand underline">
                {p.website.replace(/^https:\/\//, "")}
              </a>
            </dd>
          </dl>
          {p.check && (
            <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm">
              <span className="font-semibold">{words.check_first}:</span> {p.check}
            </p>
          )}
          <p className="mt-2 text-xs text-muted">
            {words.source}:{" "}
            <a href={p.source} target="_blank" rel="noopener noreferrer" className="break-all underline">
              {p.source.replace(/^https:\/\//, "")}
            </a>
          </p>
        </li>
      ))}
    </ul>
  );
}
