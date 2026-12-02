"use client";
// Partner lenders, grouped: in your parish, islandwide, then "check their branches".
import type { OptionsWords } from "@/lib/content";
import { groupByParish, programmesFor } from "@/lib/lenders";
import { fill } from "@/lib/readiness";
import type { Lender, Programme } from "@/lib/types";

type Props = {
  lenders: Lender[];
  parish: string | undefined;
  types: Record<string, string>;
  programmes: Programme[];
  words: OptionsWords["lenders"];
};

export default function LenderList({ lenders, parish, types, programmes, words }: Props) {
  if (lenders.length === 0) return <p className="mt-3 text-sm text-muted">{words.none}</p>;
  const g = groupByParish(lenders, parish);
  const groups = [
    { title: parish ? fill(words.in_parish, { parish }) : "", list: g.inParish },
    { title: words.islandwide, list: g.islandwide },
    { title: words.check_branches, list: g.checkBranches },
  ].filter((x) => x.list.length > 0);

  return (
    <div className="mt-3 flex flex-col gap-4">
      {groups.map((group) => (
        <section key={group.title}>
          <h4 className="text-sm font-bold uppercase tracking-wide text-muted">{group.title}</h4>
          <ul className="mt-2 flex flex-col gap-2">
            {group.list.map((l) => {
              const named = programmesFor(l, programmes).map((p) => p.name);
              return (
                <li key={l.id} className="rounded-xl bg-background p-3">
                  <p className="font-semibold leading-snug">{l.name}</p>
                  <p className="text-xs text-muted">{types[l.type] ?? l.type}</p>
                  {named.length > 0 && (
                    <p className="mt-1 text-xs">{fill(words.named_for, { list: named.join(", ") })}</p>
                  )}
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {l.website && (
                      <a href={l.website} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline">
                        {words.website} ↗
                      </a>
                    )}
                    {l.phone && (
                      <a href={`tel:${l.phone.replace(/[^\d+]/g, "")}`} className="underline">
                        {l.phone}
                      </a>
                    )}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
