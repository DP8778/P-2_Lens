import { rohlik2026Reported, rohlikAudited, rohlikOwners2024, rohlikRevenue } from "@/lib/finance/rohlik-research";

describe("Rohlik research provenance and financial reconciliation", () => {
  it("reconciles the audited debt components to the reported net debt", () => {
    for (const year of rohlikAudited) {
      expect(year.borrowings + year.leases - year.cash).toBeCloseTo(year.netDebt, 3);
      expect(year.revenue - year.grossProfit).toBeGreaterThan(0);
    }
  });

  it("keeps later press figures separate from audited rows and labels every revenue point", () => {
    expect(rohlikAudited.map((year) => year.endYear)).toEqual([2024, 2025]);
    expect(rohlik2026Reported.grossDebtIncludingLeases).toBeGreaterThan(rohlikAudited[1].borrowings + rohlikAudited[1].leases);
    expect(rohlikRevenue.every((year) => year.source.startsWith("https://") && year.millionEur > 0)).toBe(true);
    expect(rohlikRevenue.find((year) => year.endYear === 2026)?.evidence).toBe("company-summary");
  });

  it("reconciles the dated 2024 share-capital table", () => {
    expect(rohlikOwners2024.reduce((sum, owner) => sum + owner.percentage, 0)).toBeCloseTo(100, 2);
  });
});
