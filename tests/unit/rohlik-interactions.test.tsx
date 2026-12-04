import { render, screen, fireEvent, within } from "@testing-library/react";
import EarningsFlow from "@/app/[lang]/markets/rohlik/EarningsFlow";

describe("Rohlik research interactions", () => {
  it("keeps the expense waterfall without repeating the regional revenue chart", () => {
    render(<EarningsFlow />);
    expect(screen.getByText("Od tržeb k čisté ztrátě")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Podle zemí" })).not.toBeInTheDocument();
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
