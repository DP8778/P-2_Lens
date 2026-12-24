import { fireEvent, render, screen, within } from "@testing-library/react";
import { RohlikResearch } from "@/app/[lang]/markets/rohlik/RohlikResearch";

jest.mock("next/font/local", () => () => ({ variable: "test-font" }));

it("keeps all three financing charts visible and preserves their controls", () => {
  render(<RohlikResearch lang="cs-CZ" />);
  const section = screen.getByRole("region", { name: "Rozvaha a dluh" });
  const charts = within(section).getAllByRole("figure");
  expect(charts).toHaveLength(3);
  expect(new Set(charts.map((chart) => chart.parentElement)).size).toBe(1);
  expect(
    within(section).getByRole("heading", { name: "Aktiva a jejich financování" }),
  ).toBeVisible();
  expect(within(section).getByRole("heading", { name: "Vývoj finančního dluhu" })).toBeVisible();
  const maturity = within(section).getByRole("figure", { name: "Splatnosti závazků" });
  expect(maturity.closest("details")).toBeNull();
  expect(within(maturity).getByText("9,8 mil.")).toBeVisible();
  fireEvent.click(within(maturity).getByRole("button", { name: "I obchodní závazky" }));
  expect(within(maturity).getByText("144,6 mil.")).toBeVisible();
  fireEvent.click(within(section).getByRole("button", { name: "2024" }));
  expect(within(section).getByText("308,3")).toBeVisible();
  expect(screen.queryByText("FINANCOVÁNÍ")).not.toBeInTheDocument();
  expect(screen.queryByText("TRŽBY")).not.toBeInTheDocument();
  expect(screen.queryByText("ROZVAHA / AUDIT IFRS")).not.toBeInTheDocument();
});
