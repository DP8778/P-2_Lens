import { rohlikFlow as flow } from "../src/lib/finance/rohlik-flow";
import { rohlikRevenueBreakdown2025 } from "../src/lib/finance/rohlik-research";

describe("Rohlik loss-making income flow", () => {
  it("reconciles revenue and every intermediate cost bridge without negative widths", () => {
    const s = flow.statement;
    expect(rohlikRevenueBreakdown2025.byType.reduce((sum, item) => sum + item.amount, 0)).toBeCloseTo(s.revenue, 6);
    expect(s.costOfSales + s.grossProfit).toBeCloseTo(s.revenue, 6);
    expect(s.grossProfit + flow.otherIncome + flow.deficit).toBeCloseTo(flow.totalCosts, 6);
    expect(s.sellingAndDistribution + s.administrative + flow.otherCosts).toBeCloseTo(flow.totalCosts, 6);
    expect(flow.deficit).toBeCloseTo(92.641, 6);
    expect(flow.otherIncome).toBeGreaterThan(0);
    expect(flow.otherCosts).toBeGreaterThan(0);
  });
});
