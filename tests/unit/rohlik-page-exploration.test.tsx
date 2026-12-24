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

it("keeps the complete revenue history visible while showing only documented country detail", () => {
  render(
    <RevenueHistory
      compactExplorer
      darkDetail
      title="Tržby podle zemí"
      currency="EUR"
      period="FY"
      defaultYear={2025}
      note="Zdrojová data"
      sources={[{ href: "https://example.com/annual-report", label: "Závěrka" }]}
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
  expect(screen.queryByRole("button", { name: "Roky s rozpadem zemí" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Celá historie" })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^2020:/ })).toBeVisible();
  expect(
    within(screen.getByRole("navigation", { name: "Zdroje tržeb" })).getByRole("link", {
      name: "Závěrka",
    }),
  ).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: /^2023:/ }));
  expect(screen.queryByRole("navigation", { name: "Zdroje tržeb" })).not.toBeInTheDocument();
  expect(screen.getAllByRole("link", { name: "Závěrka" })).toHaveLength(1);
  expect(screen.queryByText(/Pro tento rok je doložena celková výše/)).not.toBeInTheDocument();
  expect(screen.queryByText("Tržby podle zemí · 2025")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /^2024:/ }));
  expect(
    within(screen.getByRole("navigation", { name: "Zdroje tržeb" })).getByRole("link", {
      name: "Závěrka",
    }),
  ).toBeVisible();
  expect(screen.getByText("Tržby podle zemí · 2024")).toBeVisible();
  expect(screen.getByRole("button", { name: /^2024:/ })).toHaveAttribute("aria-pressed", "true");
});

it("retains balance-sheet context across dates and restores focus on Escape", () => {
  render(<BalanceSheet />);
  const loans = screen.getByRole("button", { name: /Půjčky/ });
  fireEvent.click(loans);
  expect(screen.getByText(/Úročené půjčky jsou jednou složkou/)).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "2024" }));
  expect(loans).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByText(/K 30. 4. 2024.*opravené srovnání/)).toBeVisible();
  expect(screen.getByRole("heading", { name: "Půjčky" })).toBeVisible();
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
