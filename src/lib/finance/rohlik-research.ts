/** Rohlik Group research figures. Amounts in EUR millions, fiscal years end on 30 April.
 * Figures are transcribed from the cited company documents, not price/market data.
 * Management-account history and secondary reporting are explicitly distinguished.
 */
export const rohlikSources = {
  overview: "https://www.rohlik.fund/public/files/ke-stazeni-en/rohlik_company_overview-.pdf#page=7",
  annual2025: "https://www.rohlik.fund/public/files/ke-stazeni-en/rohlik-group-annual-report-fy-2025.pdf",
  annual2026: "https://www.rohlik.fund/public/files/ke-stazeni-en/vyrocni-zprava-rohlik-group-fy-2026_eng.pdf",
  company2026: "https://www.rohlik.fund/rohlik-group",
  prospectus: "https://assets-eu-01.kc-usercontent.com/23883f12-8a12-01af-3f05-426faedce691/bb8b2535-03ad-4f58-8dd8-127453dd1b23/JT_Rohlik%20Bonds_Prospekt%2BKID_2024.pdf#page=103",
  ownership2025: "https://cdn.rohlik.cz/files/finance/RFII_annual_report_final.pdf#page=22",
  bonds: "https://rohlikdluhopisy.cz/",
  fundReports: "https://www.rohlik.fund/dokumenty-ke-stazeni",
  "2026Summary": "https://www.seznamzpravy.cz/clanek/ekonomika-firmy-rohlik-se-blizi-k-cernym-cislum-trzby-skupiny-prekonaly-36-miliard-316223",
  valuationRound2024: "https://www.rohlik.fund/public/files/ke-stazeni-en/fond_rohlik_growth_informacni_letak_cz.pdf#page=3",
  valuationJune2026: "https://www.rohlik.fund/rohlik-group",
  valuationDec2025: "https://www.amista.cz/files/rohlik/rohlik-growth-sicav-vyrocni-zprava-2025.pdf#page=5",
} as const;

export type Evidence = "company-management" | "audited" | "company-summary" | "press-summary";
export const rohlikRevenue: ReadonlyArray<{ endYear: number; millionEur: number; evidence: Evidence; source: string }> = [
  { endYear: 2020, millionEur: 172, evidence: "company-management", source: rohlikSources.overview },
  { endYear: 2021, millionEur: 326, evidence: "company-management", source: rohlikSources.overview },
  { endYear: 2022, millionEur: 498, evidence: "company-management", source: rohlikSources.overview },
  { endYear: 2023, millionEur: 633, evidence: "company-management", source: rohlikSources.overview },
  { endYear: 2024, millionEur: 830.589, evidence: "audited", source: `${rohlikSources.annual2025}#page=18` },
  { endYear: 2025, millionEur: 1114.353, evidence: "audited", source: `${rohlikSources.annual2025}#page=18` },
  { endYear: 2026, millionEur: 1480, evidence: "company-summary", source: rohlikSources.company2026 },
];

export const rohlikAudited: ReadonlyArray<{
  endYear: number; revenue: number; grossProfit: number; operatingLoss: number;
  netLoss: number; borrowings: number; leases: number; cash: number; netDebt: number;
  equity: number; restated: boolean;
}> = [
  { endYear: 2024, revenue: 830.589, grossProfit: 282.125, operatingLoss: -78.744, netLoss: -94.419,
    borrowings: 66.463, leases: 134.526, cash: 48.013, netDebt: 152.976, equity: 106.874, restated: true },
  { endYear: 2025, revenue: 1114.353, grossProfit: 389.417, operatingLoss: -72.821, netLoss: -92.641,
    borrowings: 80.671, leases: 138.704, cash: 41.597, netDebt: 177.778, equity: 92.282, restated: false },
];

/** 2026 is a press transcription of the published group annual report, pending direct table reconciliation.
 * It is NOT inserted into the audited debt-component series. */
export const rohlik2026Reported = { grossDebtIncludingLeases: 319.4, netLoss: -66.1,
  adjustedEbitda: 23.2, operatingCashFlow: 12.7, source: rohlikSources["2026Summary"] } as const;

/** Financial debt including leases, EUR millions, fiscal year-end 30 April.
 * FY2023: prospectus PDF p.25 discloses non-current loans 33.356 + current 4.700;
 * FY2025 report PDF p.57 discloses opening lease liabilities at 1 May 2023: 89.269.
 * FY2024–2025: restated comparative / closing balances in FY2025 report p.41.
 * FY2026 remains a secondary press transcription; no fabricated component split.
 */
export type RohlikDebtPoint = {
  endYear: number; borrowings: number | null; leases: number | null;
  grossDebt: number; cash: number | null; netDebt: number | null;
  evidence: string; restated?: boolean;
  sources: ReadonlyArray<{ label: string; href: string }>;
};
export const rohlikDebtHistory: ReadonlyArray<RohlikDebtPoint> = [
  { endYear: 2023, borrowings: 33.356 + 4.700, leases: 89.269,
    grossDebt: 33.356 + 4.700 + 89.269, cash: null, netDebt: null,
    evidence: "Historické údaje IFRS",
    sources: [
      { label: "2023 · půjčky v prospektu", href: rohlikSources.prospectus.split("#")[0] + "#page=25" },
      { label: "2023 · leasingy v auditu", href: rohlikSources.annual2025 + "#page=57" },
    ] },
  ...rohlikAudited.map(record => ({
    endYear: record.endYear, borrowings: record.borrowings, leases: record.leases,
    grossDebt: record.borrowings + record.leases, cash: record.cash, netDebt: record.netDebt,
    evidence: record.restated ? "Audit IFRS · opravené srovnání" : "Audit IFRS",
    restated: record.restated,
    sources: [{ label: `${record.endYear} · audit`, href: rohlikSources.annual2025 + "#page=41" }],
  })),
  { endYear: 2026, borrowings: null, leases: null,
    grossDebt: rohlik2026Reported.grossDebtIncludingLeases, cash: null, netDebt: null,
    evidence: "Tiskový souhrn",
    sources: [{ label: "2026 · tiskový souhrn", href: rohlik2026Reported.source }] },
];

/** Private-company indicative valuations (EUR millions), not quoted share prices.
 * 2024 comes from the disclosed financing round; 2026 is an external fund appraisal. */
export const rohlikValuation = {
  lastDisclosedRound: { date: "2024-06", millionEur: 1650, source: rohlikSources.valuationRound2024 },
  externalAppraisal: { date: "2026-06-30", millionEur: 2058, source: rohlikSources.valuationJune2026 },
  priceToSalesFY2026: 2058 / rohlikRevenue.find((point) => point.endYear === 2026)!.millionEur,
  netMarginFY2026: rohlik2026Reported.netLoss / rohlikRevenue.find((point) => point.endYear === 2026)!.millionEur,
} as const;

/** Sparse observations: round-implied value, then appraisals. Not a quoted price series. */
export const rohlikValuationHistory = [
  { date: "2024-06", label: "6/2024", billionEur: 1.65, basis: "Investiční kolo", source: rohlikSources.valuationRound2024 },
  { date: "2024-12", label: "12/2024", billionEur: 1.92, basis: "Externí ocenění", source: rohlikSources.valuationRound2024 },
  { date: "2025-12", label: "12/2025", billionEur: 2.08, basis: "Externí ocenění", source: rohlikSources.valuationDec2025 },
  { date: "2026-06", label: "6/2026", billionEur: rohlikValuation.externalAppraisal.millionEur / 1000, basis: "Externí ocenění", source: rohlikSources.valuationJune2026 },
] as const;

/** Share capital percentages at the date of the 2024 bond prospectus; not a current cap table. */
export const rohlikOwners2024 = [
  { name: "Rohlik.cz investment a.s. / Tomáš Čupr", percentage: 40.27 },
  { name: "Vitavest / Index Ventures", percentage: 12.83 },
  { name: "EMEH RHLK", percentage: 9.59 },
  { name: "Sofina Ventures", percentage: 8.90 },
  { name: "EBRD", percentage: 7.30 },
  { name: "Partech Growth II", percentage: 6.84 },
  { name: "Ostatní akcionáři", percentage: 14.27 },
] as const;

export const historicalFilingArchive = [
  { name: "VELKÁ PECKA · 2016", explanation: "Výroční zpráva české provozní společnosti. Jiná právnická osoba než konsolidovaná skupina.", url: "https://drive.google.com/file/d/15_5dDo8Q5TJHGTKTxicFpRdrTmHYclU4/view" },
  { name: "VELKÁ PECKA · období do dubna 2018", explanation: "Historická výroční zpráva provozní společnosti, v archivu označená jako 2017.", url: "https://drive.google.com/file/d/1u0RUsT0N-dOhjSblwPWYvR8sr3ngQQha/view" },
  { name: "Rohlik.cz Investment · duben 2019", explanation: "Auditovaná konsolidovaná výroční zpráva dřívějšího holdingu.", url: "https://drive.google.com/file/d/155VWGQYCRvHzsOH5CV45NhSFc5OGKPeC/view" },
  { name: "Rohlik.cz Investment · duben 2020", explanation: "Auditovaná konsolidovaná výroční zpráva dřívějšího holdingu.", url: "https://drive.google.com/file/d/1OaRFtltlV-jrE4Jw5rV8h2ZL7G9DPkt7/view" },
  { name: "Rohlik.cz Investment · duben 2021", explanation: "Auditovaná konsolidovaná výroční zpráva dřívějšího holdingu.", url: "https://drive.google.com/file/d/16IH7FJCzwO8kutOvEnGVWLwA5XCaGe1K/view" },
  { name: "Rohlik.cz Investment · duben 2022", explanation: "Auditovaná konsolidovaná výroční zpráva dřívějšího holdingu.", url: "https://drive.google.com/file/d/1zfA4HXZeb5dEP-NlHrv6B-7Ve4VxshmT/view" },
  { name: "Rohlik.cz Investment · duben 2023", explanation: "Auditovaná konsolidovaná výroční zpráva dřívějšího holdingu.", url: "https://drive.google.com/file/d/1CeRNiABEpvPdTndRtld8sVUrJ1f1omrM/view" },
  { name: "Rohlik.cz Investment · duben 2024", explanation: "Auditovaná konsolidovaná závěrka dřívějšího holdingu; současně již existuje Rohlik Group.", url: "https://drive.google.com/file/d/12Kk3kic1QL5HqnZdddxyi_1BeY_-B8Qt/view" },
  { name: "Rohlik Group · k 30. 4. 2025", explanation: "Auditovaná konsolidovaná závěrka IFRS včetně opraveného srovnání k dubnu 2024.", url: rohlikSources.annual2025 },
  { name: "Rohlik Group · k 30. 4. 2026", explanation: "Novější konsolidovaná výroční zpráva; aktuální výchozí dokument pro další aktualizaci čísel.", url: rohlikSources.annual2026 },
] as const;

/** Detailed audited income statement for the year ended 30 April 2025, EUR thousands converted to EUR millions. */
export const rohlikIncomeStatement2025 = {
  endYear: 2025,
  revenue: 1114.353,
  costOfSales: 724.936,
  grossProfit: 389.417,
  sellingAndDistribution: 354.029,
  administrative: 102.864,
  otherOperatingIncome: 4.005,
  operatingProfitBeforeExceptional: -63.471,
  exceptionalItems: -9.35,
  operatingLoss: -72.821,
  netFinance: -15.141,
  associateProfit: 0.055,
  lossBeforeTax: -87.907,
  incomeTax: -4.734,
  netLoss: -92.641,
  source: `${rohlikSources.annual2025}#page=18`,
} as const;

/** FY2025 selling/distribution and administrative expense notes (EUR millions). */
export const rohlikCostDetails2025 = {
  sellingAndDistribution: [
    { label: "Kurýři a agenturní pracovníci", amount: 174.35 },
    { label: "Zaměstnanecké náklady", amount: 39.368 },
    { label: "Odpisy", amount: 41.608 },
    { label: "Vozový park: servis, pojištění a palivo", amount: 26.612 },
    { label: "Materiál a obaly", amount: 26.51 },
    { label: "Platební brány a hotovostní operace", amount: 10.411 },
    { label: "Energie a služby skladů", amount: 9.616 },
    { label: "Ostatní prodejní a distribuční náklady", amount: 25.554 },
  ],
  administrative: [
    { label: "Zaměstnanecké náklady", amount: 47.277 },
    { label: "IT, právní a odborné služby", amount: 14.613 },
    { label: "Marketing a reklama", amount: 13.366 },
    { label: "Amortizace a znehodnocení nehmotných aktiv", amount: 6.989 },
    { label: "Odpisy", amount: 5.544 },
    { label: "Očekávané úvěrové ztráty", amount: 3.36 },
    { label: "Náklady na nízkonákladové leasingy", amount: 0.841 },
    { label: "Ostatní správní náklady", amount: 10.874 },
  ],
  source: `${rohlikSources.annual2025}#page=44`,
} as const;

/** Revenue disaggregation by goods/service and region for the year ended 30 April 2025, EUR millions. */
export const rohlikRevenueBreakdown2025 = {
  byType: [
    { label: "Potraviny, doručení a lékárna", amount: 1085.072 },
    { label: "Ostatní služby", amount: 22.796 },
    { label: "Prémiové poplatky", amount: 6.485 },
  ],
  byRegion: [
    { label: "Česko", amount: 674.329 },
    { label: "Německo", amount: 217.456 },
    { label: "Maďarsko", amount: 138.436 },
    { label: "Rakousko", amount: 52.389 },
    { label: "Ostatní", amount: 31.743 },
  ],
  source: `${rohlikSources.annual2025}#page=40`,
} as const;

/** Note 4.1, PDF page 40 (printed page 24). EUR millions; region order matches byRegion above. */
export const rohlikRevenueDetail2025 = {
  primary: { previous: 810.477, regions: [658.955, 210.908, 132.918, 51.143, 31.148] },
  services: { previous: 15.522, regions: [10.829, 5.755, 4.553, 1.131, 0.528] },
  premium: { previous: 4.59, regions: [4.545, 0.793, 0.965, 0.115, 0.067] },
  policySource: `${rohlikSources.annual2025}#page=24`,
  pharmacyAndServicesSource: `${rohlikSources.annual2025}#page=25`,
} as const;

/** Audited regional revenues for FY2024, as restated in the FY2025 report, note 4.1 (EUR millions). */
export const rohlikRevenueRegions2024 = [
  { label: "Česko", amount: 514.917 }, { label: "Německo", amount: 143.245 },
  { label: "Maďarsko", amount: 114.152 }, { label: "Rakousko", amount: 39.471 },
  { label: "Ostatní", amount: 18.804 },
] as const;

/** Notes 9.1–11, PDF pages 43–44. Signed contributions in EUR millions. */
export const rohlikOtherDetails2025 = {
  operating: [
    { label: "Výnosy z pronájmu", amount: 10.04 },
    { label: "Kurzové rozdíly", amount: -0.548 },
    { label: "Prodej dlouhodobých aktiv", amount: 0.127 },
    { label: "Opravné položky k pohledávkám", amount: -0.25 },
    { label: "Ostatní provozní výnosy a náklady, čisté", amount: -5.364 },
  ],
  finance: [
    { label: "Úroky z dluhů a půjček", amount: 6.935 },
    { label: "Úroky z leasingu", amount: 9.437 },
    { label: "Úroky z vkladů (snižují náklady)", amount: -1.231 },
  ],
  source: `${rohlikSources.annual2025}#page=43`,
} as const;

/** FY2025 report, PDF p.54 / printed p.38, maturity table; EUR millions.
 * These are the report's carrying-amount buckets, not an interest-inclusive cash-flow forecast. */
export const rohlikMaturities2025 = [
  { label: "Do 3 měsíců", loans: 1.506, leases: 8.278, payables: 134.844 },
  { label: "3–12 měsíců", loans: 4.260, leases: 22.317, payables: 0 },
  { label: "1–5 let", loans: 13.373, leases: 81.040, payables: 0 },
  { label: "Nad 5 let", loans: 61.532, leases: 27.069, payables: 0 },
] as const;
export const rohlikFinancingContext = {
  eibCommitment2026: 30,
  eibSource: "https://www.eib.org/en/press/all/2026-191-eib-deepens-partnership-with-rohlik-through-a-eur30-million-scale-up-financing-top-up-for-veloq-its-automation-platform",
  ebrdSource: "https://www.ebrd.com/home/news-and-events/news/2024/ebrd-increases-stake-in-online-food-retailer-rohlik.html",
  maturitySource: `${rohlikSources.annual2025}#page=54`,
} as const;

/** Consolidated balance sheet: FY2025 report, PDF p.19, EUR millions.
 * FY2024 is the restated comparative. Other liabilities = provisions + deferred tax
 * + contract liabilities + income tax payable; never counted as financial debt. */
export const rohlikBalanceSheets = [
  { year: 2024, assets: 415.181, equity: 106.874, liabilities: 308.307,
    nonCurrentAssets: 293.136, inventory: 31.607, receivables: 37.673,
    currentFinancialAssets: 4.752, cash: 48.013, loans: 66.463, leases: 134.526,
    payables: 98.200, otherLiabilities: 9.118 },
  { year: 2025, assets: 457.490, equity: 92.282, liabilities: 365.208,
    nonCurrentAssets: 303.367, inventory: 43.897, receivables: 59.830,
    currentFinancialAssets: 8.799, cash: 41.597, loans: 80.671, leases: 138.704,
    payables: 134.844, otherLiabilities: 10.989 },
] as const;
