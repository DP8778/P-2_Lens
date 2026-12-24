import { fireEvent, render, screen, within } from "@testing-library/react";
import ValuationHistory from "@/app/[lang]/markets/rohlik/ValuationHistory";

it("keeps sparse private valuations accessible and exposes the selected source", () => {
  render(<ValuationHistory />);
  expect(
    screen.getByRole("graphics-document", { name: /Vývoj ocenění Rohlíku/ }),
  ).toHaveAccessibleName(/nejde o burzovní kurz/);
  const events = screen.getByRole("group", { name: "Všechna ocenění a jejich zdroje" });
  expect(events.closest("details")).toBeNull();
  expect(within(events).getAllByRole("button")).toHaveLength(4);
  expect(within(events).getAllByRole("link")).toHaveLength(4);
  expect(within(events).getByRole("link", { name: "Zdroj ocenění 6/2024" })).toBeVisible();
  const round = screen.getByRole("button", { name: /6\/2024, Investiční kolo/ });
  fireEvent.keyDown(round, { key: "Enter" });
  expect(round).toHaveAttribute("aria-pressed", "true");
  expect(screen.getAllByText("1,65 mld. EUR").some((node) => node.closest("figcaption"))).toBe(
    true,
  );
  expect(screen.getByRole("link", { name: "Doklad ocenění ↗" })).toHaveAttribute(
    "href",
    expect.stringContaining("fond_rohlik_growth"),
  );
});
