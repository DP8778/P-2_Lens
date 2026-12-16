import { rohlikDebtHistory } from "@/lib/finance/rohlik-research";

it("extends group debt to 2023 using documented loan and lease balances", () => {
  expect(rohlikDebtHistory.map((point) => point.endYear)).toEqual([2023, 2024, 2025, 2026]);
  const oldest = rohlikDebtHistory[0];
  expect(oldest.borrowings).toBeCloseTo(38.056, 3);
  expect(oldest.leases).toBeCloseTo(89.269, 3);
  expect(oldest.grossDebt).toBeCloseTo(127.325, 3);
  expect(oldest.cash).toBeNull();
  expect(oldest.netDebt).toBeNull();
  expect(oldest.sources).toHaveLength(2);
});

it("reconciles all available components without fabricating a press-reported split", () => {
  for (const point of rohlikDebtHistory) {
    if (point.borrowings !== null && point.leases !== null) {
      expect(point.borrowings + point.leases).toBeCloseTo(point.grossDebt, 3);
    }
    if (point.netDebt !== null && point.cash !== null) {
      expect(point.grossDebt - point.cash).toBeCloseTo(point.netDebt, 3);
    }
  }
  expect(rohlikDebtHistory.at(-1)).toMatchObject({
    grossDebt: 319.4,
    borrowings: null,
    leases: null,
    netDebt: null,
    evidence: "Tiskový souhrn",
  });
});
