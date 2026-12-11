import { fireEvent, render, screen, within } from "@testing-library/react";
import FinancialOverview from "@/app/[lang]/markets/rohlik/FinancialOverview";
import DebtMaturity from "@/app/[lang]/markets/rohlik/DebtMaturity";
import { rohlikMaturities2025, rohlikAudited } from "@/lib/finance/rohlik-research";

it("switches between two views of the same income statement without duplicating charts", () => {
  render(<FinancialOverview />);
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  expect(screen.getByRole("button", { name: /^Čistá ztráta:/ })).toBeVisible();
  expect(screen.queryByText("Od tržeb k čisté ztrátě")).not.toBeInTheDocument();
  const controls = screen.getByRole("group", { name: "Zobrazení výsledovky" });
  fireEvent.click(within(controls).getByRole("button", { name: "Od tržeb k výsledku" }));
  expect(screen.getByText("Od tržeb k čisté ztrátě")).toBeVisible();
  expect(screen.queryByRole("button", { name: /^Čistá ztráta:/ })).not.toBeInTheDocument();
  fireEvent.click(within(controls).getByRole("button", { name: "Tok tržeb" }));
  expect(screen.getByRole("button", { name: /^Čistá ztráta:/ })).toBeVisible();
});

it("adds trade payables only when explicitly selected", () => {
  render(<DebtMaturity />);
  expect(screen.getByText("9,8 mil.")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "I obchodní závazky" }));
  expect(screen.getByText("144,6 mil.")).toBeVisible();
  expect(screen.queryByText("9,8 mil.")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Půjčky a leasingy" }));
  expect(screen.getByText("9,8 mil.")).toBeVisible();
});

it("reconciles all maturity buckets to the audited loan and lease balances", () => {
  const total = (key: "loans" | "leases") => rohlikMaturities2025.reduce((sum, row) => sum + row[key], 0);
  expect(total("loans")).toBeCloseTo(rohlikAudited[1].borrowings, 3);
  expect(total("leases")).toBeCloseTo(rohlikAudited[1].leases, 3);
});
