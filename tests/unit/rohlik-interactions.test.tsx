import { render, screen, fireEvent, within } from "@testing-library/react";
import EarningsFlow from "@/app/[lang]/markets/rohlik/EarningsFlow";

describe("Rohlik research interactions", () => {
  it("switches revenue dimensions without displaying both at once", () => {
    render(<EarningsFlow />);
    expect(screen.getByText("Česko")).toBeInTheDocument();
    expect(screen.queryByText("Prémiové poplatky")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Podle služeb" }));
    expect(screen.getByRole("button", { name: "Podle služeb" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Prémiové poplatky")).toBeInTheDocument();
    expect(screen.queryByText("Česko")).not.toBeInTheDocument();
  });
  it("opens the matching cost detail using either the switcher or keyboard on the chart", () => {
    render(<EarningsFlow />);
    expect(screen.getByText("Kurýři a agenturní pracovníci")).toBeInTheDocument();
    const controls = screen.getByRole("group", { name: "Detail nákladů" });
    fireEvent.click(within(controls).getByRole("button", { name: "Správa" }));
    expect(screen.getByText("Marketing a reklama")).toBeInTheDocument();
    expect(screen.queryByText("Kurýři a agenturní pracovníci")).not.toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("button", { name: /Prodej a distribuce:.*Zobrazit detail/ }), { key: "Enter" });
    expect(screen.getByText("Kurýři a agenturní pracovníci")).toBeInTheDocument();
    fireEvent.click(within(controls).getByRole("button", { name: "Prodané zboží" }));
    expect(screen.getByText(/Rozpad podle sortimentu nebo dodavatelů/)).toBeInTheDocument();
  });
});
