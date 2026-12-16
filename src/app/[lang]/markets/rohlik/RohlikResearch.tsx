import localFont from "next/font/local";
import {
  historicalFilingArchive,
  rohlik2026Reported,
  rohlikAudited,
  rohlikDebtHistory,
  rohlikOwners2024,
  rohlikRevenue,
  rohlikRevenueBreakdown2025,
  rohlikRevenueRegions2024,
  rohlikSources,
  rohlikValuation,
} from "@/lib/finance/rohlik-research";
import styles from "./page.module.css";
import surface from "@/components/company/ResearchSurface.module.css";
import RevenueHistory from "@/components/company/RevenueHistory";
import CompanyLinks from "@/components/company/CompanyLinks";
import FinancialOverview from "./FinancialOverview";
import DebtMaturity from "./DebtMaturity";
import BalanceSheet from "./BalanceSheet";
import BusinessSummary from "./BusinessSummary";
import RohlikNews from "./RohlikNews";
import ValuationHistory from "./ValuationHistory";
import { rohlikFinancingContext } from "@/lib/finance/rohlik-research";

const geistSerif = localFont({
  src: "../../../../fonts/GeistSerif-Variable.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-rohlik-serif",
});

const clashDisplay = localFont({
  src: "../../../../fonts/ClashDisplay-Semibold.woff2",
  weight: "600",
  display: "swap",
  variable: "--font-rohlik-clash",
});
const clashRegular = localFont({
  src: "../../../../fonts/ClashDisplay-Regular.otf",
  weight: "400",
  display: "swap",
  variable: "--font-rohlik-clash-regular",
});
const geistSans = localFont({
  src: "../../../../fonts/Geist-Variable.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-rohlik-geist",
});

const decimal = (n: number, digits = 1) =>
  new Intl.NumberFormat("cs-CZ", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(n);
const source = (href: string, label: string) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={styles.sourceLink}>
    {label}
  </a>
);

function RevenueChart() {
  return (
    <RevenueHistory
      compactExplorer
      darkDetail
      title="Vývoj tržeb"
      currency="EUR"
      defaultYear={2025}
      period="Účetní rok končí 30. dubna"
      points={rohlikRevenue.map((point) => ({
        year: point.endYear,
        total: point.millionEur,
        evidence:
          point.evidence === "audited"
            ? "Audit IFRS"
            : point.evidence === "company-summary"
              ? "Údaj společnosti"
              : "Manažerské údaje",
        regions:
          point.endYear === 2024
            ? rohlikRevenueRegions2024
            : point.endYear === 2025
              ? rohlikRevenueBreakdown2025.byRegion
              : undefined,
      }))}
      note="Rozpad podle zemí: 2024–2025. Účetní rok končí 30. dubna."
      sources={[
        { href: rohlikSources.overview, label: "Prezentace" },
        { href: rohlikSources.annual2025 + "#page=40", label: "Závěrka 2025" },
        { href: rohlikSources.company2026, label: "Údaj 2026" },
      ]}
    />
  );
}

function DebtChart() {
  const max = Math.max(...rohlikDebtHistory.map((record) => record.grossDebt));
  return (
    <figure
      className={`${styles.figure} ${styles.debtHistory}`}
      aria-labelledby="debt-history-title"
    >
      <div className={styles.figureTop}>
        <h3 id="debt-history-title">Vývoj finančního dluhu</h3>
        <span>mil. EUR · k 30. dubnu</span>
      </div>
      <div
        className={styles.debtRows}
        role="img"
        aria-label={rohlikDebtHistory
          .map(
            (record) =>
              `${record.endYear}: finanční dluh ${decimal(record.grossDebt)} milionů eur. ${record.evidence}.` +
              (record.borrowings !== null && record.leases !== null
                ? ` Půjčky ${decimal(record.borrowings)}, leasingy ${decimal(record.leases)}.`
                : " Rozpis není ověřen.") +
              (record.netDebt !== null && record.cash !== null
                ? ` Čistý dluh ${decimal(record.netDebt)}, hotovost ${decimal(record.cash)}.`
                : ""),
          )
          .join(" ")}
      >
        {rohlikDebtHistory.map((record) => (
          <div className={styles.debtRow} key={record.endYear}>
            <strong>
              {record.endYear}
              {record.restated && <sup>†</sup>}
            </strong>
            <div className={styles.debtTrack} aria-hidden="true">
              {record.borrowings !== null && record.leases !== null ? (
                <>
                  <div
                    className={styles.loans}
                    style={{ width: `${(record.borrowings / max) * 100}%` }}
                  />
                  <div
                    className={styles.leases}
                    style={{ width: `${(record.leases / max) * 100}%` }}
                  />
                </>
              ) : (
                <div
                  className={styles.debtReported}
                  style={{ width: `${(record.grossDebt / max) * 100}%` }}
                />
              )}
            </div>
            <b>{decimal(record.grossDebt)} mil.</b>
            {record.netDebt !== null && record.cash !== null ? (
              <small>
                čistý {decimal(record.netDebt)} · hotovost {decimal(record.cash)}
              </small>
            ) : record.borrowings === null ? (
              <small>{record.evidence}</small>
            ) : null}
          </div>
        ))}
      </div>
      <div className={styles.legend}>
        <span>
          <i className={styles.loansKey} />
          Půjčky
        </span>
        <span>
          <i className={styles.leasesKey} />
          Leasingy
        </span>
        <span>
          <i className={styles.debtReportedKey} />
          Celkem · bez ověřeného rozpisu
        </span>
      </div>
      <details className={styles.compactDetails}>
        <summary>Podklady a srovnatelnost let</summary>
        <p>
          Finanční dluh zahrnuje půjčky a leasingy. Rok 2023 vychází z historických údajů v
          prospektu a auditu; † 2024 je opravené srovnání. Údaj 2026 je převzat z tiskového souhrnu.
          Hotovost a čistý dluh uvádíme jen tam, kde jsou ověřeny.
        </p>
        <div className={styles.debtSources}>
          {rohlikDebtHistory
            .flatMap((record) => record.sources)
            .map((item) => (
              <span key={item.label}>{source(item.href, item.label)}</span>
            ))}
        </div>
      </details>
    </figure>
  );
}

function Ownership() {
  const revenue2026 = rohlikRevenue.find((point) => point.endYear === 2026)!.millionEur;
  return (
    <section className={styles.section} id="vlastnictvi" aria-labelledby="ownership-title">
      <div className={styles.sectionHeading}>
        <span className={styles.overline}>VLASTNICTVÍ</span>
        <h2 id="ownership-title">Akcie a vlastníci</h2>
      </div>
      <div className={styles.ownershipWorkspace}>
        <div className={styles.valuationPanel}>
          <div className={`${styles.valuationTop} ${surface.dark}`}>
            <div className={styles.valuationCurrent}>
              <span>INDIKATIVNÍ OCENĚNÍ · 30. 6. 2026</span>
              <strong>
                {decimal(rohlikValuation.externalAppraisal.millionEur / 1000, 3)} mld. EUR
              </strong>
            </div>
            <div className={styles.valuationRound}>
              <span>INVESTIČNÍ KOLO · 6/2024</span>
              <strong>
                {decimal(rohlikValuation.lastDisclosedRound.millionEur / 1000, 2)} mld. EUR
              </strong>
            </div>
          </div>
          <ValuationHistory />
          <dl className={styles.valuationMetrics}>
            <div>
              <dt>P/S · FY2026</dt>
              <dd>{decimal(rohlikValuation.priceToSalesFY2026, 2)}×</dd>
              <small>
                {decimal(rohlikValuation.externalAppraisal.millionEur, 0)} /{" "}
                {decimal(revenue2026, 0)} mil. EUR tržeb
              </small>
            </div>
            <div>
              <dt>P/E · FY2026</dt>
              <dd>nelze použít</dd>
              <small>Čistá ztráta {decimal(rohlik2026Reported.netLoss)} mil. EUR</small>
            </div>
            <div>
              <dt>Čistá marže · FY2026</dt>
              <dd>{decimal(rohlikValuation.netMarginFY2026 * 100)} %</dd>
              <small>Čistý výsledek / tržby</small>
            </div>
          </dl>
          <div className={styles.valuationFoot}>
            <p>
              Soukromá firma · ocenění z investičního kola a odhadů fondu, nikoli burzovní kurz.
            </p>
            <div>
              {source(rohlikValuation.lastDisclosedRound.source, "Kolo 2024")}
              {source(rohlikValuation.externalAppraisal.source, "Ocenění 2026")}
              {source(rohlik2026Reported.source, "Výsledek 2026")}
            </div>
          </div>
        </div>
        <div className={styles.ownerLayout}>
          <div className={styles.ownerCard}>
            <span>PROSPEKT DLUHOPISŮ · 2024</span>
            <h3>Rozdělení základního kapitálu</h3>
            <p className={styles.localNote}>Podíl na celku · stav v prospektu 2024</p>
            <div className={styles.ownerRows}>
              {rohlikOwners2024.map((owner) => (
                <div key={owner.name} className={styles.ownerRow}>
                  <div>
                    <span>{owner.name}</span>
                    <strong>{decimal(owner.percentage, 2)} %</strong>
                  </div>
                  <div className={styles.ownerTrack}>
                    <i style={{ width: `${owner.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
            {source(rohlikSources.prospectus, "Prospekt · tabulka akcionářů")}
          </div>
          <div className={styles.ownerSide}>
            <span>POZDĚJŠÍ DOKUMENT · 30. 4. 2025</span>
            <strong>32,07 %</strong>
            <p>Přímý podíl Rohlik.cz investment a.s. k 30. 4. 2025.</p>
            <details className={styles.ownerMethod}>
              <summary>Jak číst tyto podíly</summary>
              <p>
                Další účast vede přes Rohlik Growth SICAV. Podíly jednotlivých společností nelze
                jednoduše sečíst jako osobní podíl Tomáše Čupra.
              </p>
            </details>
            {source(`${rohlikSources.annual2025}#page=42`, "Výroční zpráva 2025")}
            {source(rohlikSources.ownership2025, "Schéma 2025")}
          </div>
        </div>
      </div>
      <details className={styles.compactDetails}>
        <summary>Vlastnické vztahy a financování</summary>
        <div className={styles.ownershipContext}>
          <article>
            <h3>Zakladatel a holding</h3>
            <p>
              Tomáš Čupr drží účast prostřednictvím společností. Podíl holdingu v Rohlíku není totéž
              co jeho osobní ekonomický podíl; rozhodující jsou i další vlastnické vrstvy.
            </p>
          </article>
          <article>
            <h3>Investoři financují expanzi</h3>
            <p>
              EBRD potvrdila další kapitálovou investici v roce 2024. V kole se účastnily také
              Sofina, Index Ventures a Quadrille. Oznámení neobsahuje jejich nové přesné procentní
              podíly.
            </p>
            {source(rohlikFinancingContext.ebrdSource, "EBRD · investiční kolo 2024")}
          </article>
          <article>
            <h3>Akcie a úvěr jsou jiná věc</h3>
            <p>
              EBRD je doloženým akcionářem. EIB ve svém oznámení poskytuje úvěrové financování. Z
              úvěru proto neodvozujeme vlastnictví akcií.
            </p>
            {source(rohlikFinancingContext.eibSource, "EIB · forma financování")}
          </article>
        </div>
      </details>
    </section>
  );
}

export function RohlikResearch({ lang }: { lang: string }) {
  return (
    <main
      data-company="rohlik"
      className={`${styles.page} ${geistSerif.variable} ${clashDisplay.variable} ${clashRegular.variable} ${geistSans.variable}`}
    >
      <CompanyLinks lang={lang} active="rohlik" />
      <FinancialOverview />

      <section className={styles.section} id="vykonnost" aria-labelledby="performance-title">
        <div className={styles.sectionHeading}>
          <span className={styles.overline}>TRŽBY</span>
          <h2 id="performance-title">Růst a geografický mix</h2>
        </div>
        <RevenueChart />
      </section>

      <section className={styles.section} id="dluh" aria-labelledby="debt-title">
        <div className={styles.sectionHeading}>
          <span className={styles.overline}>FINANCOVÁNÍ</span>
          <h2 id="debt-title">Rozvaha a dluh</h2>
          <p>Co skupina vlastní, čím to financuje a kolik dluhu zbývá po odečtení hotovosti.</p>
        </div>
        <BalanceSheet />
        <div className={styles.debtTrend}>
          <DebtChart />
        </div>
        <details className={styles.compactDetails}>
          <summary>Splatnosti závazků</summary>
          <DebtMaturity />
        </details>
      </section>

      <Ownership />
      <BusinessSummary />
      <RohlikNews />

      <details className={styles.dataDisclosure} id="archiv">
        <summary>
          Data a zdroje <span>Výkazy, metodika a srovnatelnost let</span>
        </summary>{" "}
        <div className={styles.disclosure}>
          <strong>Rozsah dat</strong>
          <p>
            Jádrem je konsolidovaná Rohlik Group a.s. Účetní rok končí 30. dubna: „2025“ tedy
            znamená 1. 5. 2024–30. 4. 2025. Nejstarší dohledané dokumenty (od roku 2016) patří jiným
            společnostem ve skupině. Bez ověření totožného rozsahu je do jedné finanční časové řady
            nespojujeme.
          </p>
        </div>{" "}
        <div className={styles.statement}>
          <div>
            <span className={styles.overline}>AUDITOVANÉ VÝKAZY</span>
            <h3>Dva srovnatelné roky</h3>
          </div>
          <div className={styles.tableScroll}>
            <table>
              <caption>
                Rohlik Group, IFRS, v milionech eur. Rok 2024 je opravené srovnání zveřejněné v
                závěrce 2025.
              </caption>
              <thead>
                <tr>
                  <th scope="col">Ukazatel · mil. EUR</th>
                  <th scope="col">30. 4. 2024 †</th>
                  <th scope="col">30. 4. 2025</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Tržby", "revenue"],
                  ["Hrubý zisk", "grossProfit"],
                  ["Provozní výsledek", "operatingLoss"],
                  ["Čistý výsledek", "netLoss"],
                  ["Úročené půjčky", "borrowings"],
                  ["Leasingové závazky", "leases"],
                  ["Hotovost", "cash"],
                  ["Čistý dluh", "netDebt"],
                  ["Vlastní kapitál", "equity"],
                ].map(([label, key]) => (
                  <tr key={key}>
                    <th scope="row">{label}</th>
                    {rohlikAudited.map((year) => (
                      <td key={year.endYear}>
                        {decimal(year[key as keyof typeof year] as number)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            † Opravené srovnání. Údaje z auditované konsolidované výroční zprávy, výsledovka s. 18,
            rozvaha s. 19, definice čistého dluhu s. 41.{" "}
            {source(rohlikSources.annual2025, "Otevřít originál")}
          </p>
        </div>
        <div className={styles.resultStrip}>
          <div>
            <span>ČISTÁ ZTRÁTA 2024</span>
            <strong>−€94,4 mil.</strong>
            <small>auditované, opravené srovnání</small>
          </div>
          <div>
            <span>ČISTÁ ZTRÁTA 2025</span>
            <strong>−€92,6 mil.</strong>
            <small>auditované</small>
          </div>
          <div>
            <span>ČISTÁ ZTRÁTA 2026*</span>
            <strong>−€66,1 mil.</strong>
            <small>podle tiskového shrnutí výroční zprávy</small>
          </div>
        </div>
        <p className={styles.prose}>
          Pozor na změnu srovnání: tiskové shrnutí zprávy 2026 uvádí za předchozí rok ztrátu 94,3
          mil. EUR, kdežto výkaz vydaný za rok končící v dubnu 2025 vykazuje 92,6 mil. EUR. Dokud
          nebude ověřeno vysvětlení rozdílu v poznámkách novější zprávy, nejde o bezvýhradně
          srovnatelnou řadu.
        </p>
        <p className={styles.prose}>
          Upravená EBITDA za rok 2026 podle tiskového shrnutí dosáhla +
          {decimal(rohlik2026Reported.adjustedEbitda)} mil. EUR a provozní peněžní tok +
          {decimal(rohlik2026Reported.operatingCashFlow)} mil. EUR.{" "}
          <strong>Upravená EBITDA není čistý zisk ani volný peněžní tok.</strong> Investice do
          skladů, odpisy, financování a leasingy jsou pro posouzení celého modelu dál zásadní. *
          Novější výsledek zde má nižší úroveň ověření než auditované tabulky 2024–25.{" "}
          {source(rohlikSources["2026Summary"], "Tiskové shrnutí")}
        </p>
        <div className={styles.explainGrid}>
          <article>
            <span>01</span>
            <h3>Půjčky ≠ leasingy</h3>
            <p>
              Leasing zachycuje mimo jiné práva užívat sklady a další aktiva. Je součástí finančního
              dluhu, ale z hlediska provozu i splatnosti se liší od bankovních úvěrů a dluhopisů.
            </p>
          </article>
          <article>
            <span>02</span>
            <h3>Čistý dluh ≠ všechny závazky</h3>
            <p>
              Účetní závazky k dubnu 2025 činily 365,2 mil. EUR včetně obchodních závazků a dalších
              položek. Zaměnit tuto částku s čistým dluhem by zkreslilo odpověď.
            </p>
          </article>
          <article>
            <span>03</span>
            <h3>Růst si vyžádal kapitál</h3>
            <p>
              Ve srovnání dubna 2024 a 2025 hrubý dluh vzrostl o 18,4 mil. EUR; podle pozdějšího
              tiskového shrnutí až na 319,4 mil. EUR v dubnu 2026. Detail nového dluhu je nutné číst
              v novější výroční zprávě.
            </p>
          </article>
        </div>{" "}
        <section className={styles.section} aria-labelledby="archive-title">
          <div className={styles.sectionHeading}>
            <span className={styles.overline}>ZDROJOVÉ DOKUMENTY</span>
            <h2 id="archive-title">Výkazy od počátků</h2>
            <p>
              Rohlík vznikl v roce 2014. Ve veřejném archivu jsou dohledatelné výroční dokumenty
              provozní firmy a předchozího holdingu od roku 2016. Odkazy vedou přímo na jednotlivé
              zprávy; neznamená to jednu nepřerušenou auditovanou řadu za dnešní skupinu.
            </p>
          </div>
          <div className={styles.archive}>
            {historicalFilingArchive.map((item, index) => (
              <a key={item.name} href={item.url} target="_blank" rel="noopener noreferrer">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <strong>{item.name}</strong>
                  <p>{item.explanation}</p>
                </div>
                <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
          <div className={styles.archiveNote}>
            K dalším primárním listinám: {source(rohlikSources.fundReports, "Archiv Rohlik.fund")} ·{" "}
            {source(rohlikSources.bonds, "Archiv emitentů dluhopisů")}. První úplně srovnatelné
            období, starší vlastnické změny a nové zveřejněné výkazy je vhodné doplňovat po
            jednotlivých letech s kontrolou účetní jednotky.
          </div>
        </section>
      </details>
      <footer className={styles.footer}>
        <strong>Stav rešerše · 3. 12. 2026</strong>
        <p>
          Rohlik Group není veřejně obchodovaná. Úroveň ověření a období jsou uvedené u jednotlivých
          grafů.
        </p>
      </footer>
    </main>
  );
}
