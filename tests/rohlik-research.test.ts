import { rohlik2026Reported, rohlikAudited, rohlikCostDetails2025, rohlikIncomeStatement2025, rohlikOwners2024, rohlikRevenue, rohlikRevenueBreakdown2025, rohlikRevenueRegions2024 } from "@/lib/finance/rohlik-research";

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

  it("reconciles the audited earnings waterfall and detailed operating costs", () => {
    const statement = rohlikIncomeStatement2025;
    expect(statement.revenue - statement.costOfSales).toBeCloseTo(statement.grossProfit, 3);
    expect(statement.grossProfit - statement.sellingAndDistribution - statement.administrative + statement.otherOperatingIncome).toBeCloseTo(statement.operatingProfitBeforeExceptional, 3);
    expect(statement.operatingProfitBeforeExceptional + statement.exceptionalItems).toBeCloseTo(statement.operatingLoss, 3);
    expect(rohlikCostDetails2025.sellingAndDistribution.reduce((sum, item) => sum + item.amount, 0)).toBeCloseTo(statement.sellingAndDistribution, 3);
    expect(rohlikCostDetails2025.administrative.reduce((sum, item) => sum + item.amount, 0)).toBeCloseTo(statement.administrative, 3);
    expect(rohlikRevenueBreakdown2025.byType.reduce((sum, item) => sum + item.amount, 0)).toBeCloseTo(statement.revenue, 3);
    expect(rohlikRevenueBreakdown2025.byRegion.reduce((sum, item) => sum + item.amount, 0)).toBeCloseTo(statement.revenue, 3);
    expect(rohlikRevenueRegions2024.reduce((sum, item) => sum + item.amount, 0)).toBeCloseTo(rohlikAudited[0].revenue, 3);
    expect(rohlikRevenueRegions2024.map(item => item.label)).toEqual(rohlikRevenueBreakdown2025.byRegion.map(item => item.label));
  });
});
