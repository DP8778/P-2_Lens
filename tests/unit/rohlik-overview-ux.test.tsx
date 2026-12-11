import { fireEvent, render, screen, within } from "@testing-library/react";
import FinancialOverview from "@/app/[lang]/markets/rohlik/FinancialOverview";
import { rohlikComparison as comparison } from "@/lib/finance/rohlik-comparison";

it("keeps an expense selected through all three views and exposes one shared detail", () => {
  render(<FinancialOverview />);
  fireEvent.click(screen.getByRole("button", { name: /^Prodej a distribuce: 354,0/ }));
  expect(screen.getAllByText(/Náklady na doručení a prodej zahrnují/).length).toBeGreaterThan(0);
  fireEvent.click(screen.getByRole("button", { name: "Od tržeb k výsledku" }));
  const waterfall = screen.getByRole("group", { name: "Zobrazení výsledovky" });
  expect(within(waterfall).getByRole("button", { name: "Od tržeb k výsledku" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(screen.getByRole("button", { name: /^Prodej a distribuce: −354,0/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  fireEvent.click(screen.getByRole("button", { name: "Výnosy a náklady" }));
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
  fireEvent.click(screen.getByRole("button", { name: "Výnosy a náklady" }));
  expect(screen.getAllByText("1 118,4").length).toBeGreaterThan(0);
  expect(screen.getAllByText("1 211,1").length).toBeGreaterThan(0);
  const table = screen.getByText("Částky v tabulce");
  fireEvent.click(table);
  expect(screen.getByRole("table", { name: /Srovnání výnosů a nákladů/ })).toBeInTheDocument();
});
