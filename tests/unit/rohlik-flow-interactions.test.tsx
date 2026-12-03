import { fireEvent, render, screen } from "@testing-library/react";
import IncomeFlow from "@/app/[lang]/markets/rohlik/IncomeFlowV2";

describe("Rohlik flow exploration", () => {
  it("opens a cost explanation from a node and a flow, and closes it", () => {
    render(<IncomeFlow />);
    expect(screen.getByText(/Vyber položku nebo tok v grafu/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Prodej a distribuce: 354,0/ }));
    expect(screen.getByText(/Náklady na doručení a prodej/)).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("button", { name: /Tržby celkem → Prodané zboží/ }), {
      key: "Enter",
    });
    expect(screen.getByText(/Pořizovací náklady na prodané zboží/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Potraviny, doručení a lékárna:/ }));
    expect(screen.getByText(/Výkaz tyto tři části dále nerozděluje/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Zavřít detail" }));
    expect(screen.getByText(/Vyber položku nebo tok v grafu/)).toBeInTheDocument();
  });
});

it("shows the signed loss only as the final result, never as an incoming flow", () => {
  render(<IncomeFlow />);
  const result = screen.getByRole("button", { name: /Čistá ztráta/ });
  expect(result).toHaveTextContent("-92,6");
  fireEvent.click(result);
  expect(screen.getByText(/Záporná částka znamená/)).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /ztráta.*→/ })).not.toBeInTheDocument();
});

it("opens the selected revenue source from its ribbon and exposes an audited country breakdown", () => {
  render(<IncomeFlow />);
  fireEvent.keyDown(screen.getByRole("button", { name: /Potraviny, doručení a lékárna →/ }), { key: "Enter" });
  expect(screen.getByRole("heading", { name: "Doručení" })).toBeInTheDocument();
  expect(screen.getByText(/Do tržeb vstupuje provize/)).toBeInTheDocument();
  expect(screen.getAllByText(/Samostatná částka nezveřejněna/)).toHaveLength(2);
  fireEvent.click(screen.getByRole("button", { name: "Podle zemí" }));
  expect(screen.getByText("659,0 mil. EUR")).toBeInTheDocument();
  expect(screen.getByText("Česko")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Členění tržeb · poznámka/ })).toHaveAttribute("href", expect.stringContaining("#page=40"));
  fireEvent.click(screen.getByRole("button", { name: /^Prémiové poplatky:/ }));
  expect(screen.getByText("Předplatné Premium / Xtra")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Co zahrnuje" })).toHaveAttribute("aria-pressed", "true");
});

it("shows costs and margins and drills from the loss calculation into an expense category", () => {
  render(<IncomeFlow />);
  fireEvent.click(screen.getByRole("button", { name: /^Prodané zboží:/ }));
  expect(screen.getByText("Hrubá marže skupiny")).toBeInTheDocument();
  expect(screen.getByText("34,9 %", { selector: "dd" })).toBeInTheDocument();
  expect(screen.getByText(/Samostatnou marži potravin/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /^Čistá ztráta:/ }));
  fireEvent.click(screen.getByRole("button", { name: /− Prodej a distribuce:.*Rozbalit podrobnosti/ }));
  expect(screen.getAllByText("Kurýři a agenturní pracovníci")[0]).toBeInTheDocument();
  expect(screen.getByText("174,4 mil. EUR")).toBeInTheDocument();
  expect(screen.getByText("Materiál a obaly")).toBeInTheDocument();
  expect(screen.queryByText("Proč končí hospodaření ve ztrátě?")).not.toBeInTheDocument();
});

it("returns keyboard focus to the selected node when Escape closes the detail", () => {
  render(<IncomeFlow />);
  const source = screen.getByRole("button", { name: /^Ostatní služby:/ });
  fireEvent.click(source);
  const heading = screen.getByRole("heading", { name: "Ostatní služby" });
  expect(heading).toHaveFocus();
  fireEvent.keyDown(heading, { key: "Escape" });
  expect(source).toHaveFocus();
  expect(screen.queryByRole("heading", { name: "Ostatní služby" })).not.toBeInTheDocument();
});
