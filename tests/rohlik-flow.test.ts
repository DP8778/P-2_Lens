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

import { rohlikRevenueDetail2025, rohlikOtherDetails2025, rohlikCostDetails2025 } from "../src/lib/finance/rohlik-research";
import { rohlikFlowDetails } from "../src/lib/finance/rohlik-flow-details";

it("reconciles all regional drilldowns by category and by country", () => {
  const keys = ["primary", "services", "premium"] as const;
  keys.forEach((key, index) => {
    expect(rohlikRevenueDetail2025[key].regions.reduce((sum, n) => sum + n, 0)).toBeCloseTo(rohlikRevenueBreakdown2025.byType[index].amount, 6);
    expect(rohlikFlowDetails[key].regions?.map(row => row.amount)).toEqual([...rohlikRevenueDetail2025[key].regions]);
  });
  rohlikRevenueBreakdown2025.byRegion.forEach((region, index) => {
    expect(keys.reduce((sum, key) => sum + rohlikRevenueDetail2025[key].regions[index], 0)).toBeCloseTo(region.amount, 6);
  });
});

it("reconciles detailed costs, finance income offsets and the signed loss bridge", () => {
  expect(rohlikOtherDetails2025.finance.reduce((sum, row) => sum + row.amount, 0)).toBeCloseTo(-flow.statement.netFinance, 6);
  expect(rohlikOtherDetails2025.operating.reduce((sum, row) => sum + row.amount, 0)).toBeCloseTo(flow.statement.otherOperatingIncome, 6);
  expect(rohlikFlowDetails.loss.sections![0].rows.reduce((sum, row) => sum + row.amount, 0)).toBeCloseTo(flow.statement.netLoss, 6);
  expect(rohlikCostDetails2025.sellingAndDistribution.reduce((sum, row) => sum + row.amount, 0)).toBeCloseTo(flow.statement.sellingAndDistribution, 6);
  expect(rohlikFlowDetails.goods.metrics![0].value).toBe("34,9 %");
});
