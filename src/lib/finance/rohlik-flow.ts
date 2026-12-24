import { rohlikIncomeStatement2025 as statement } from "./rohlik-research";

/** Positive-width accounting bridge. The deficit is NOT a cash inflow. EUR millions. */
export const rohlikFlow = {
  statement,
  otherIncome: statement.otherOperatingIncome + statement.associateProfit,
  otherCosts: -statement.exceptionalItems - statement.netFinance - statement.incomeTax,
  deficit: -statement.netLoss,
  get totalCosts() {
    return statement.sellingAndDistribution + statement.administrative + this.otherCosts;
  },
};
