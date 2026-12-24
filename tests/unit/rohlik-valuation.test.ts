import {
  rohlik2026Reported,
  rohlikRevenue,
  rohlikValuation,
  rohlikValuationHistory,
} from "@/lib/finance/rohlik-research";

it("keeps the private-company valuation and revenue multiple on a stated basis", () => {
  const revenue = rohlikRevenue.find((point) => point.endYear === 2026)!;
  expect(rohlikValuation.lastDisclosedRound.date).toBe("2024-06");
  expect(rohlikValuation.externalAppraisal.date).toBe("2026-06-30");
  expect(rohlikValuation.priceToSalesFY2026).toBeCloseTo(
    rohlikValuation.externalAppraisal.millionEur / revenue.millionEur,
  );
  expect(rohlikValuation.priceToSalesFY2026).toBeCloseTo(1.39, 2);
  expect(rohlik2026Reported.netLoss).toBeLessThan(0);
  expect(rohlikValuation.netMarginFY2026).toBeCloseTo(-0.0447, 3);
  expect(rohlikValuationHistory.map((point) => point.billionEur)).toEqual([
    1.65, 1.92, 2.08, 2.058,
  ]);
  expect(rohlikValuationHistory[0].basis).toBe("Investiční kolo");
  expect(rohlikValuationHistory.slice(1).every((point) => point.basis === "Externí ocenění")).toBe(
    true,
  );
});
