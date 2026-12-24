import { fireEvent, render, screen, within } from "@testing-library/react";
import FinancialOverview from "@/app/[lang]/markets/rohlik/FinancialOverview";
import { rohlikComparison as comparison } from "@/lib/finance/rohlik-comparison";
const chartLabels = {
  flow: "Tok tržeb",
  waterfall: "Od tržeb k výsledku",
  comparison: "Výnosy a náklady",
} as const;
function chooseChart(view: keyof typeof chartLabels) {
  fireEvent.click(screen.getByRole("button", { name: /Typ grafu/ }));
  fireEvent.click(screen.getByRole("menuitemradio", { name: chartLabels[view] }));
}

it("keeps an expense selected through all three views and exposes one shared detail", () => {
  render(<FinancialOverview />);
  fireEvent.click(screen.getByRole("button", { name: /^Prodej a distribuce: 354,0/ }));
  expect(screen.getAllByText(/Náklady na doručení a prodej zahrnují/).length).toBeGreaterThan(0);
  chooseChart("waterfall");
  expect(screen.getByRole("button", { name: /Typ grafu/ })).toHaveTextContent(
    chartLabels.waterfall,
  );
  expect(screen.getByRole("button", { name: /^Prodej a distribuce: −354,0/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  chooseChart("comparison");
  expect(screen.getByRole("heading", { name: "Prodej a distribuce" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Na 100 € tržeb" }));
  expect(
    within(screen.getByRole("figure", { name: "Na každých 100 € tržeb" })).getByRole("button", {
      name: /Prodej a distribuce/,
    }),
  ).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("heading", { name: "Na každých 100 € tržeb" })).toBeInTheDocument();
  expect(screen.getByText("−31,77")).toBeInTheDocument();
});

it("reconciles comparable totals and shows a signed net result, never a third cost", () => {
  expect(comparison.income - comparison.costs).toBeCloseTo(comparison.net, 6);
  expect(comparison.perHundred(comparison.net)).toBeCloseTo(-8.3134, 3);
  render(<FinancialOverview />);
  chooseChart("comparison");
  expect(screen.getAllByText("1 118,4").length).toBeGreaterThan(0);
  expect(screen.getAllByText("1 211,1").length).toBeGreaterThan(0);
  const table = screen.getByText("Částky v tabulce");
  fireEvent.click(table);
  expect(screen.getByRole("table", { name: /Srovnání výnosů a nákladů/ })).toBeInTheDocument();
});
