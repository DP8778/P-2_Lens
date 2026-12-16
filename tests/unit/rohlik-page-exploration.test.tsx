import { fireEvent, render, screen, within } from "@testing-library/react";
import RevenueHistory from "@/components/company/RevenueHistory";
import BalanceSheet from "@/app/[lang]/markets/rohlik/BalanceSheet";
import FinancialOverview from "@/app/[lang]/markets/rohlik/FinancialOverview";
import {
  rohlikRevenue,
  rohlikRevenueBreakdown2025,
  rohlikRevenueRegions2024,
} from "@/lib/finance/rohlik-research";
const chartLabels = {
  flow: "Tok tržeb",
  waterfall: "Od tržeb k výsledku",
  comparison: "Výnosy a náklady",
} as const;
function chooseChart(view: keyof typeof chartLabels) {
  fireEvent.click(screen.getByRole("button", { name: /Typ grafu/ }));
  fireEvent.click(screen.getByRole("menuitemradio", { name: chartLabels[view] }));
}

it("distinguishes missing geography and focuses on years with a documented breakdown", () => {
  render(
    <RevenueHistory
      compactExplorer
      title="Tržby podle zemí"
      currency="EUR"
      period="FY"
      defaultYear={2025}
      note="Zdrojová data"
      sources={[]}
      points={rohlikRevenue.map((p) => ({
        year: p.endYear,
        total: p.millionEur,
        evidence: p.evidence,
        regions:
          p.endYear === 2025
            ? rohlikRevenueBreakdown2025.byRegion
            : p.endYear === 2024
              ? rohlikRevenueRegions2024
              : undefined,
      }))}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: /^2023:/ }));
  expect(screen.queryByText(/Pro tento rok je doložena celková výše/)).not.toBeInTheDocument();
  expect(screen.queryByText("Tržby podle zemí · 2025")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Roky s rozpadem zemí" }));
  expect(screen.queryByRole("button", { name: /^2023:/ })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^2025:/ })).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(screen.getByRole("button", { name: /^2024:/ }));
  fireEvent.click(screen.getByRole("button", { name: "Celá historie" }));
  expect(screen.getByRole("button", { name: /^2024:/ })).toHaveAttribute("aria-pressed", "true");
});

it("retains balance-sheet context across dates and restores focus on Escape", () => {
  render(<BalanceSheet />);
  const loans = screen.getByRole("button", { name: /Půjčky/ });
  fireEvent.click(loans);
  expect(screen.getByText(/Úročené půjčky jsou jednou složkou/)).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "2024" }));
  expect(loans).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByText(/VYSVĚTLENÍ POLOŽKY · 2024/)).toBeVisible();
  fireEvent.keyDown(screen.getByRole("button", { name: "2024" }), { key: "Escape" });
  expect(screen.queryByText(/Úročené půjčky jsou jednou složkou/)).not.toBeInTheDocument();
  expect(loans).toHaveFocus();
});

it("retains normalized units and the selected expense between waterfall and comparison", () => {
  render(<FinancialOverview />);
  chooseChart("waterfall");
  fireEvent.click(screen.getByRole("button", { name: "Na 100 € tržeb" }));
  const distribution = screen.getByRole("button", { name: /^Prodej a distribuce: −31,77/ });
  fireEvent.click(distribution);
  chooseChart("comparison");
  expect(screen.getByRole("button", { name: "Na 100 € tržeb" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(
    within(screen.getByRole("figure", { name: "Na každých 100 € tržeb" })).getByRole("button", {
      name: /Prodej a distribuce/,
    }),
  ).toHaveAttribute("aria-pressed", "true");
});

it("starts with a readable comparison on mobile but honors an explicit chart choice", () => {
  const original = window.matchMedia;
  window.matchMedia = jest.fn().mockImplementation((query) => ({
    matches: true,
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }));
  try {
    render(<FinancialOverview />);
    expect(screen.getByRole("button", { name: /Typ grafu/ })).toHaveTextContent(
      chartLabels.comparison,
    );
    chooseChart("flow");
    expect(screen.getByRole("button", { name: /Typ grafu/ })).toHaveTextContent(chartLabels.flow);
  } finally {
    window.matchMedia = original;
  }
});
