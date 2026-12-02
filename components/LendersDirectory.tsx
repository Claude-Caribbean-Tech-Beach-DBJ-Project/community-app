"use client";
// Every partner lender, filterable by parish and type. Starts on the owner's parish.
import { useState } from "react";
import type { OptionsWords } from "@/lib/content";
import type { LendersContent, Programme } from "@/lib/types";
import { useLoanFile } from "@/lib/useLoanFile";
import LenderList from "./LenderList";

type Props = { lenders: LendersContent; programmes: Programme[]; words: OptionsWords };

export default function LendersDirectory({ lenders, programmes, words }: Props) {
  const { file } = useLoanFile();
  const [parish, setParish] = useState<string | null>(null); // null = use their answer
  const [type, setType] = useState("");
  const shownParish = parish ?? file?.answers.parish ?? "";
  const list = lenders.lenders.filter((l) => !type || l.type === type);

  const select = "mt-1 min-h-11 w-full rounded-lg border-2 border-black/15 bg-white px-2";
  return (
    <>
      <div className="card mt-6 grid grid-cols-2 gap-3 p-4">
        <label className="text-sm font-semibold">
          {words.lenders.parish_label}
          <select value={shownParish} onChange={(e) => setParish(e.target.value)} className={select}>
            <option value="">{words.lenders_page.parish_all}</option>
            {lenders.parishes.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          {" "}
          <select value={type} onChange={(e) => setType(e.target.value)} className={select} aria-label={words.lenders_page.type_all}>
            <option value="">{words.lenders_page.type_all}</option>
            {Object.entries(lenders.types).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="card mt-4 p-4">
        <LenderList lenders={list} parish={shownParish || undefined} types={lenders.types} programmes={programmes} words={words.lenders} />
      </div>
    </>
  );
}
