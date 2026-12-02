// Partner lenders for a programme, grouped by how near they are. Pure functions, tested in tests/options.test.ts.
import type { Lender, Programme } from "./types";

/** The lenders a programme names: a list of ids, "any" partner lender, or every lender of one type. */
export function lendersOf(programme: Programme | null, lenders: Lender[]): Lender[] {
  if (!programme) return lenders;
  const l = programme.lenders;
  if (!l || l === "any") return lenders;
  if (Array.isArray(l)) return l.map((id) => lenders.find((x) => x.id === id)).filter((x): x is Lender => !!x);
  return lenders.filter((x) => x.type === l.type);
}

export type LenderGroups = { inParish: Lender[]; islandwide: Lender[]; checkBranches: Lender[] };

/** In the owner's parish first, then islandwide, then "check their branches" (we couldn't confirm). */
export function groupByParish(lenders: Lender[], parish: string | undefined): LenderGroups {
  const groups: LenderGroups = { inParish: [], islandwide: [], checkBranches: [] };
  for (const l of lenders) {
    if (l.parishes === "all") groups.islandwide.push(l);
    else if (Array.isArray(l.parishes) && parish && l.parishes.includes(parish)) groups.inParish.push(l);
    else if (l.parishes === "unknown") groups.checkBranches.push(l);
    // A lender with a known list that doesn't include this parish is left out: it has no branch there.
    else if (!parish) groups.checkBranches.push(l);
  }
  return groups;
}

/** Which programmes name this lender (by id or by its type). */
export function programmesFor(lender: Lender, programmes: Programme[]): Programme[] {
  return programmes.filter((p) => {
    const l = p.lenders;
    return Array.isArray(l) ? l.includes(lender.id) : !!l && l !== "any" && l.type === lender.type;
  });
}
