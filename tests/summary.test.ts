import { describe, expect, it } from "vitest";
import { questions, readiness } from "@/lib/content";
import { buildSummary, businessRows, summaryText } from "@/lib/summary";
import type { LoanReadyFile } from "@/lib/types";

// SAMPLE hurricane-hit farmer.
const file: LoanReadyFile = {
  answers: { parish: "St. Elizabeth", sector: "agriculture", collateral: "unsure" },
  items: { registered: "have", trn: "have", records: "have", rada: "not_yet" },
};

describe("lender summary (SAMPLE farmer)", () => {
  const proofs = [
    { itemId: "registered", name: "sample-registration.jpg", isImage: true },
    { itemId: "trn", name: "should-never-show.jpg", isImage: true },
    { itemId: "records", name: "sample-sales.pdf", isImage: false },
  ];
  const summary = buildSummary(file, questions.questions, readiness, proofs);
  const row = (id: string) => summary.rows.find((r) => r.id === id)!;

  it("shows answers with their short labels, using the summary wording where set", () => {
    const rows = businessRows(questions.questions, file.answers);
    expect(rows).toContainEqual({ label: "Parish", value: "St. Elizabeth" });
    expect(rows).toContainEqual({ label: "Collateral", value: "Not sure yet" });
    expect(rows.find((r) => r.label === "Amount needed")).toBeUndefined();
  });

  it("marks proof honestly", () => {
    expect(row("registered").status).toBe("documented");
    expect(row("registered").proofs.map((p) => p.name)).toEqual(["sample-registration.jpg"]);
    expect(row("records").status).toBe("documented");
  });

  it("never lists a file against a no-photo item, and says the original is shown in person", () => {
    expect(row("trn").status).toBe("self_reported");
    expect(row("trn").proofs).toEqual([]);
    expect(row("trn").inPerson).toBe(true);
  });

  it("shows unanswered items to the lender as Not yet", () => {
    expect(row("credit").status).toBe("unanswered");
    expect(row("credit").statusLabel).toBe(readiness.labels.not_yet);
  });

  it("includes the farmer-only RADA item", () => {
    expect(row("rada").statusLabel).toBe(readiness.labels.not_yet);
  });

  it("makes a text version with no proof file names", () => {
    const text = summaryText(
      summary,
      { title: "T", subtitle: "S", prepared: "P", counts: "C", footer: "F" },
      ["Keeping records"],
      "Lessons",
    );
    expect(text).toContain("Parish: St. Elizabeth");
    expect(text).toContain("Keeping records");
    expect(text).not.toContain("sample-registration.jpg");
  });
});
