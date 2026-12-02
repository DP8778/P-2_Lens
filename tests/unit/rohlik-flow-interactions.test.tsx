import { fireEvent, render, screen } from "@testing-library/react";
import IncomeFlow from "@/app/[lang]/markets/rohlik/IncomeFlow";

describe("Rohlik flow exploration", () => {
  it("opens a cost explanation from a node and a flow, and closes it", () => {
    render(<IncomeFlow />);
    expect(screen.getByText(/Klikni na položku v grafu/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Prodej a distribuce: 354,0/ }));
    expect(screen.getByText(/Náklady na doručení a prodej/)).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("button", { name: /Tržby celkem → Prodané zboží/ }), {
      key: "Enter",
    });
    expect(screen.getByText(/Pořizovací náklady na prodané zboží/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Potraviny, doručení a lékárna:/ }));
    expect(screen.getByText(/Výkaz tyto tři části dále nerozděluje/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Zavřít detail" }));
    expect(screen.getByText(/Klikni na položku v grafu/)).toBeInTheDocument();
  });
});

it("shows the signed loss only as the final result, never as an incoming flow", () => {
  const { container } = render(<IncomeFlow />);
  expect(container.querySelector("svg")).not.toHaveTextContent("Čistá ztráta");
  const result = screen.getByRole("button", { name: /Čistá ztráta/ });
  expect(result).toHaveTextContent("-92,6");
  fireEvent.click(result);
  expect(screen.getByText(/Záporná částka znamená/)).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /ztráta.*→/ })).not.toBeInTheDocument();
});
