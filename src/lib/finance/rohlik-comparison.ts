import { rohlikFlow } from "./rohlik-flow";

const s = rohlikFlow.statement;

/** A simplified, signed FY2025 accounting bridge in EUR millions. */
export const rohlikComparison = {
  revenue: s.revenue,
  otherIncome: rohlikFlow.otherIncome,
  income: s.revenue + rohlikFlow.otherIncome,
  goods: s.costOfSales,
  distribution: s.sellingAndDistribution,
  admin: s.administrative,
  otherCosts: rohlikFlow.otherCosts,
  costs: s.costOfSales + rohlikFlow.totalCosts,
  net: s.netLoss,
  source: s.source,
  perHundred(amount: number) {
    return (amount / s.revenue) * 100;
  },
} as const;
