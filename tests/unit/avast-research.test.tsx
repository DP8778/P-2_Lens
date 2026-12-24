import { fireEvent, render, screen, within } from "@testing-library/react";
import { AvastResearch } from "@/app/[lang]/markets/avast/AvastResearch";
import AvastFinancialOverview from "@/app/[lang]/markets/avast/AvastFinancialOverview";
import { avastResearch } from "@/lib/finance/avast-research";

jest.mock("next/font/local", () => () => ({ variable: "test-font" }));

it("retains the historical scope and independent revenue and balance year controls", () => {
  render(<AvastResearch lang="cs-CZ" />);
  expect(screen.getByText(/Historický profil samostatného Avastu za rok 2021/)).toBeVisible();
  const hero = screen.getByLabelText("Hospodaření za rok 2021 v kostce");
  expect(within(hero).getByText("941,1 mil. USD")).toBeVisible();
  expect(within(hero).getByText("84,1 %")).toBeVisible();
  expect(within(hero).getByText("348,4 mil. USD")).toBeVisible();
  const geography = screen.getByRole("figure", { name: "Vývoj tržeb" });
  fireEvent.click(within(geography).getByRole("button", { name: /^2019:/ }));
  expect(within(geography).getByText("Tržby podle zemí · 2019")).toBeVisible();
  const balance = screen.getByRole("figure", { name: "Aktiva a jejich financování" });
  fireEvent.click(within(balance).getByRole("button", { name: "2020" }));
  expect(within(balance).getByText(/K 31. 12. 2020/)).toBeVisible();
  expect(within(balance).getByText("723,1")).toBeVisible();
  expect(within(geography).getByText("Tržby podle zemí · 2019")).toBeVisible();
  expect(
    screen.getByRole("figure", { name: "Vývoj finančního dluhu" }).closest("details"),
  ).toBeNull();
  expect(screen.getByRole("link", { name: /Rozvaha · s. 4/ })).toHaveAttribute(
    "href",
    avastResearch.sources.fy2021,
  );
});

it("preserves a selected expense while changing charts with the shared keyboard menu", () => {
  render(<AvastFinancialOverview />);
  fireEvent.click(screen.getByRole("button", { name: /^Náklady na služby/ }));
  expect(screen.getByRole("heading", { name: "Náklady na služby" })).toBeVisible();
  const trigger = screen.getByRole("button", { name: /Typ grafu/ });
  fireEvent.keyDown(trigger, { key: "ArrowDown" });
  const options = screen.getAllByRole("menuitemradio");
  options[0].focus();
  fireEvent.keyDown(options[0], { key: "End" });
  expect(options[1]).toHaveFocus();
  fireEvent.click(options[1]);
  expect(trigger).toHaveFocus();
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^Náklady na služby: -149,5/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(screen.getByRole("link", { name: /Výsledovka a poznámky/ })).toHaveAttribute(
    "href",
    avastResearch.sources.fy2021,
  );
  fireEvent.click(screen.getByRole("button", { name: "Zavřít detail" }));
  expect(screen.queryByRole("heading", { name: "Náklady na služby" })).not.toBeInTheDocument();
});
