import { fireEvent, render, screen } from "@testing-library/react";
import FinancialOverview from "@/app/[lang]/markets/rohlik/FinancialOverview";
import DebtMaturity from "@/app/[lang]/markets/rohlik/DebtMaturity";
import { rohlikMaturities2025, rohlikAudited } from "@/lib/finance/rohlik-research";
const chartLabels = {
  flow: "Tok tržeb",
  waterfall: "Od tržeb k výsledku",
  comparison: "Výnosy a náklady",
} as const;
function chooseChart(view: keyof typeof chartLabels) {
  fireEvent.click(screen.getByRole("button", { name: /Typ grafu/ }));
  fireEvent.click(screen.getByRole("menuitemradio", { name: chartLabels[view] }));
}

it("switches between two views of the same income statement without duplicating charts", () => {
  render(<FinancialOverview />);
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  expect(screen.getByRole("button", { name: /^Čistá ztráta:/ })).toBeVisible();
  expect(screen.queryByText("Od tržeb k čisté ztrátě")).not.toBeInTheDocument();
  chooseChart("waterfall");
  expect(screen.getByText("Od tržeb k čisté ztrátě")).toBeVisible();
  expect(screen.queryByRole("button", { name: /^Čistá ztráta:/ })).not.toBeInTheDocument();
  chooseChart("flow");
  expect(screen.getByRole("button", { name: /^Čistá ztráta:/ })).toBeVisible();
});

it("keeps the styled chart menu keyboard operable", () => {
  render(<FinancialOverview />);
  const trigger = screen.getByRole("button", { name: /Typ grafu/ });
  fireEvent.keyDown(trigger, { key: "ArrowDown" });
  const options = screen.getAllByRole("menuitemradio");
  expect(options).toHaveLength(3);
  options[0].focus();
  fireEvent.keyDown(options[0], { key: "ArrowDown" });
  expect(options[1]).toHaveFocus();
  fireEvent.keyDown(options[1], { key: "Escape" });
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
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
  const total = (key: "loans" | "leases") =>
    rohlikMaturities2025.reduce((sum, row) => sum + row[key], 0);
  expect(total("loans")).toBeCloseTo(rohlikAudited[1].borrowings, 3);
  expect(total("leases")).toBeCloseTo(rohlikAudited[1].leases, 3);
});
