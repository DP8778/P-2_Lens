import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import RohlikNews from "@/app/[lang]/markets/rohlik/RohlikNews";

describe("Rohlik news snapshot", () => {
  it("shows dated sourced news without contacting the API until a visitor submits a key", async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: "api_quota" }),
    });
    const previousFetch = global.fetch;
    global.fetch = fetchMock;
    try {
      render(<RohlikNews />);
      expect(screen.getByText(/Archivní výběr/)).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { name: "Nové centrum v Opatovicích" }),
      ).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "J&T Banka ↗" })).toHaveAttribute(
        "href",
        expect.stringContaining("jtbank.cz"),
      );
      expect(fetchMock).not.toHaveBeenCalled();

      fireEvent.click(screen.getByText("Použít vlastní AI model"));
      fireEvent.change(screen.getByLabelText("API klíč"), { target: { value: "sk-test" } });
      fireEvent.click(screen.getByRole("button", { name: "Vygenerovat vlastním modelem" }));
      await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/ai/rohlik-news",
        expect.objectContaining({ method: "POST" }),
      );
      await waitFor(() =>
        expect(screen.getByText(/API účet OpenAI nemá dostupný kredit/)).toBeInTheDocument(),
      );
      expect(
        screen.getByRole("heading", { name: "Nové centrum v Opatovicích" }),
      ).toBeInTheDocument();
      expect(screen.getByLabelText("API klíč")).toHaveValue("");
    } finally {
      global.fetch = previousFetch;
    }
  });
});

it("keeps the last successful research visible when a later request fails", async () => {
  const previousFetch = global.fetch;
  global.fetch = jest
    .fn()
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        researchedAt: "2026-12-10",
        from: "2026-11-10",
        items: [
          {
            title: "Ověřená nová událost",
            text: "Detail zprávy",
            eventDate: "2026-12-09",
            sources: [],
          },
        ],
      }),
    })
    .mockResolvedValueOnce({ ok: false, json: async () => ({ error: "api_quota" }) });
  try {
    render(<RohlikNews />);
    fireEvent.click(screen.getByText("Použít vlastní AI model"));
    fireEvent.change(screen.getByLabelText("API klíč"), { target: { value: "sk-test" } });
    fireEvent.click(screen.getByRole("button", { name: "Vygenerovat vlastním modelem" }));
    await screen.findByText("Ověřená nová událost");
    fireEvent.change(screen.getByLabelText("API klíč"), { target: { value: "sk-test" } });
    fireEvent.click(screen.getByRole("button", { name: "Vygenerovat vlastním modelem" }));
    await screen.findByText(/API účet OpenAI nemá dostupný kredit/);
    expect(screen.getByText("Ověřená nová událost")).toBeVisible();
    expect(screen.getByLabelText("API klíč")).toHaveValue("");
  } finally {
    global.fetch = previousFetch;
  }
});
