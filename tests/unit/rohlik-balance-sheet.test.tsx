import { render, screen, fireEvent } from "@testing-library/react";
import BalanceSheet from "@/app/[lang]/markets/rohlik/BalanceSheet";
import { rohlikBalanceSheets } from "@/lib/finance/rohlik-research";

it("distinguishes all liabilities, financial debt and net debt and switches the reporting date", () => {
  render(<BalanceSheet />);
  expect(screen.getByText("365,2")).toBeVisible();
  expect(screen.getByText("219,4")).toBeVisible();
  expect(screen.getByText("177,8")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "2024" }));
  expect(screen.getByText("308,3")).toBeVisible();
  expect(screen.getByText("201,0")).toBeVisible();
  expect(screen.getByText("153,0")).toBeVisible();
  expect(screen.queryByText("365,2")).not.toBeInTheDocument();
  expect(screen.getByText(/K 30. 4. 2024.*opravené srovnání/)).toBeVisible();
});

it.each(rohlikBalanceSheets)("reconciles all balance-sheet segments in $year", b => {
  expect(b.nonCurrentAssets + b.inventory + b.receivables + b.currentFinancialAssets + b.cash).toBeCloseTo(b.assets, 3);
  expect(b.loans + b.leases + b.payables + b.otherLiabilities).toBeCloseTo(b.liabilities, 3);
  expect(b.liabilities + b.equity).toBeCloseTo(b.assets, 3);
});
