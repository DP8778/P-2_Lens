import Link from "next/link";
import { notFound } from "next/navigation";
import localFont from "next/font/local";
import { isLocale } from "@/i18n/getDictionary";
import { historicalFilingArchive, rohlik2026Reported, rohlikAudited, rohlikOwners2024, rohlikRevenue, rohlikRevenueBreakdown2025, rohlikRevenueRegions2024, rohlikSources } from "@/lib/finance/rohlik-research";
import styles from "./page.module.css";
import FinancialOverview from "./FinancialOverview";
import DebtMaturity from "./DebtMaturity";
import BusinessSummary from "./BusinessSummary";
import { rohlikFinancingContext } from "@/lib/finance/rohlik-research";

const geistSerif = localFont({ src: "../../../../fonts/GeistSerif-Variable.woff2", weight: "100 900", display: "swap" });

const decimal = (n: number, digits = 1) => new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);
const regionColors = ["#386dba", "#62a6d3", "#8ab2bd", "#c2af8a", "#cbd4d2"];
const source = (href: string, label: string) => <a href={href} target="_blank" rel="noopener noreferrer" className={styles.sourceLink}>{label} ↗</a>;

function RevenueChart() {
  return <figure className={styles.figure}>
    <div className={styles.figureTop}><div><span className={styles.overline}>01 / VÝVOJ</span><h3>Tržby skupiny</h3></div><span>mil. EUR · rok končící 30. dubna</span></div>
    <div className={styles.revenueChart} role="img" aria-label="Tržby v milionech eur: 2020 172, 2021 326, 2022 498, 2023 633, 2024 830,6, 2025 1114,4 a 2026 přibližně 1480. Starší hodnoty jsou manažerské údaje, roky 2024 a 2025 auditované, rok 2026 je údaj zveřejněný společností.">
      <div className={styles.gridLines} aria-hidden="true"><span>1 500</span><span>1 000</span><span>500</span><span>0</span></div>
      <div className={styles.revenueBars}>{rohlikRevenue.map((point) => <div className={styles.revenueColumn} key={point.endYear}>
        <strong>{decimal(point.millionEur, point.endYear <= 2023 || point.endYear === 2026 ? 0 : 1)}</strong>
        <div className={`${styles.revenueBar} ${point.evidence === "audited" ? styles.audited : point.evidence === "company-summary" ? styles.latest : styles.management}`} style={{ height: `calc((100% - 55px) * ${point.millionEur / 1500})` }}>
          {(point.endYear === 2024 ? rohlikRevenueRegions2024 : point.endYear === 2025 ? rohlikRevenueBreakdown2025.byRegion : null)?.map((region, index) => <span key={region.label} className={styles.regionSegment} title={`${region.label}: ${decimal(region.amount)} mil. EUR · ${decimal(region.amount / point.millionEur * 100)} %`} style={{height: `${region.amount / point.millionEur * 100}%`, background: regionColors[index]}} />)}
        </div>
        <span>{point.endYear}</span></div>)}</div>
    </div>
    <div className={styles.regionLegend} aria-label="Legenda zemí v auditovaných sloupcích">{rohlikRevenueBreakdown2025.byRegion.map((region, i) => <span key={region.label}><i style={{ background: regionColors[i] }} />{region.label}</span>)}</div>
    <figcaption className={styles.caption}><span>Sloupce 2024 a 2025 zobrazují ověřené tržby podle zemí. U ostatních let rozdělení v této řadě nemáme, proto je nedoplňujeme odhadem. 2020–23: manažerská řada z firemní prezentace · 2024–25: audit IFRS · 2026: údaj společnosti za poslední fiskální rok. Změny struktury skupiny a účetních metod omezují přímé srovnání.</span><span>{source(rohlikSources.overview, "Prezentace")}{source(rohlikSources.annual2025, "Závěrka 2025")}{source(rohlikSources.company2026, "Údaj 2026")}</span></figcaption>
  </figure>;
}

function DebtChart() {
  const max = rohlik2026Reported.grossDebtIncludingLeases;
  return <figure className={styles.figure}>
    <div className={styles.figureTop}><div><span className={styles.overline}>03 / FINANCOVÁNÍ</span><h3>Dluh a hotovost</h3></div><span>mil. EUR · stav k 30. dubnu</span></div>
    <div className={styles.debtRows} role="img" aria-label="V roce 2024 půjčky 66,5, leasingy 134,5, hrubý finanční dluh 201,0, hotovost 48,0 a čistý dluh 153,0 milionů eur. V roce 2025 půjčky 80,7, leasingy 138,7, hrubý dluh 219,4, hotovost 41,6 a čistý dluh 177,8. Za rok 2026 tiskové shrnutí výroční zprávy uvádí hrubý dluh včetně leasingů 319,4; rozklad a čistý dluh zde nejsou ověřeny.">
      {rohlikAudited.map((record) => <div className={styles.debtRow} key={record.endYear}>
        <strong>{record.endYear}{record.restated && <sup>†</sup>}</strong>
        <div className={styles.debtTrack}><div className={styles.loans} style={{ width: `${record.borrowings / max * 100}%` }} /><div className={styles.leases} style={{ width: `${record.leases / max * 100}%` }} /></div>
        <b>{decimal(record.borrowings + record.leases)} mil.</b>
        <small>čistý {decimal(record.netDebt)} · hotovost {decimal(record.cash)}</small>
      </div>)}
      <div className={styles.debtRow}><strong>2026<span className={styles.asterisk}>*</span></strong><div className={`${styles.debtTrack} ${styles.pressTrack}`}><div style={{ width: "100%" }} /></div><b>319,4 mil.</b><small>rozklad zatím neověřen</small></div>
    </div>
    <div className={styles.legend}><span><i className={styles.loansKey} />Půjčky a úročené závazky</span><span><i className={styles.leasesKey} />Leasingy</span><span><i className={styles.pressKey} />Tiskové shrnutí</span></div>
    <figcaption className={styles.caption}><span>Hrubý finanční dluh = půjčky + leasingové závazky; čistý dluh = hrubý dluh − hotovost. Nezahrnuje závazky vůči dodavatelům. † Srovnávací rok 2024 je v auditu 2025 opraven. * Číslo 2026 přebíráme ze shrnutí zveřejněné výroční zprávy, zatím bez ověření rozpisu přímo ve výkazu.</span><span>{source(`${rohlikSources.annual2025}#page=41`, "Audit a definice")}{source(rohlikSources["2026Summary"], "Shrnutí 2026")}</span></figcaption>
  </figure>;
}

function Ownership() {
  return <section className={styles.section} id="vlastnictvi" aria-labelledby="ownership-title"><div className={styles.sectionHeading}><span className={styles.overline}>03 / VLASTNICTVÍ</span><h2 id="ownership-title">Kdo Rohlik vlastní?</h2><p>Největším doloženým akcionářem je Tomáš Čupr přes své společnosti. Níže jsou datované podíly; úplné aktuální složení po navýšení kapitálu v roce 2026 není ověřeno.</p></div>
    <div className={styles.ownerLayout}><div className={styles.ownerCard}><span>PROSPEKT DLUHOPISŮ · 2024</span><h3>Rozdělení základního kapitálu</h3><div className={styles.ownerRows}>{rohlikOwners2024.map((owner) => <div key={owner.name} className={styles.ownerRow}><div><span>{owner.name}</span><strong>{decimal(owner.percentage, 2)} %</strong></div><div className={styles.ownerTrack}><i style={{ width: `${owner.percentage / 45 * 100}%` }} /></div></div>)}</div>{source(rohlikSources.prospectus, "Prospekt · tabulka akcionářů")}</div>
      <div className={styles.ownerSide}><span>POZDĚJŠÍ DOKUMENT · 30. 4. 2025</span><strong>32,07 %</strong><p>přímý podíl Rohlik.cz investment a.s. v Rohlik Group podle konsolidované výroční zprávy. Zpráva dalšího financujícího subjektu kreslí vedle něj 11,42% podíl držený Rohlik Growth SICAV; holding Tomáše Čupra vlastní 50,01 % tohoto fondu.</p><details className={styles.ownerMethod}><summary>Jak číst tyto podíly</summary><p>Podíly různých právnických osob nelze bez dalšího sečíst a vydávat za Čuprův čistý ekonomický podíl. V roce 2026 došlo k dalšímu navýšení kapitálu; aktuální úplný seznam všech vlastníků a tříd akcií zde není ověřen.</p></details>{source(`${rohlikSources.annual2025}#page=42`, "Výroční zpráva 2025")}{source(rohlikSources.ownership2025, "Schéma 2025")}</div></div>
    <div className={styles.ownershipContext}>
      <article><h3>Zakladatel a holding</h3><p>Tomáš Čupr drží účast prostřednictvím společností. Podíl holdingu v Rohlíku není totéž co jeho osobní ekonomický podíl; rozhodující jsou i další vlastnické vrstvy.</p></article>
      <article><h3>Investoři financují expanzi</h3><p>EBRD potvrdila další kapitálovou investici v roce 2024. V kole se účastnily také Sofina, Index Ventures a Quadrille. Oznámení neobsahuje jejich nové přesné procentní podíly.</p>{source(rohlikFinancingContext.ebrdSource, "EBRD · investiční kolo 2024")}</article>
      <article><h3>Akcie a úvěr jsou jiná věc</h3><p>EBRD je doloženým akcionářem. EIB ve svém oznámení poskytuje úvěrové financování. Z úvěru proto neodvozujeme vlastnictví akcií.</p>{source(rohlikFinancingContext.eibSource, "EIB · forma financování")}</article>
    </div>
  </section>;
}

export default async function RohlikPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const latestAudited = rohlikAudited[1];
  return <main className={`${styles.page} ${geistSerif.className}`}>
    <Link href={`/${lang}/markets`} className={styles.back}>← Markets</Link>
    <FinancialOverview />

    <section className={styles.section} id="vykonnost" aria-labelledby="performance-title"><div className={styles.sectionHeading}><span className={styles.overline}>01 / VÝKONNOST</span><h2 id="performance-title">Jak rychle Rohlik roste?</h2><p>Tržby v čase a jejich skladba.</p></div>
      <div className={styles.kpis}><div><span>TRŽBY · 2025 / AUDIT</span><strong>€1,114<span> mld.</span></strong><small>+34,2 % proti opravenému srovnání 2024</small></div><div><span>HRUBÁ MARŽE · 2025 / VÝPOČET</span><strong>{decimal(latestAudited.grossProfit / latestAudited.revenue * 100)}<span> %</span></strong><small>389,4 mil. EUR hrubého zisku / 1 114,4 mil. EUR tržeb</small></div><div><span>ČISTÝ VÝSLEDEK · 2025 / AUDIT</span><strong className={styles.negative}>−€92,6<span> mil.</span></strong><small>Provozní výsledek: ztráta 72,8 mil. EUR</small></div></div>
      <RevenueChart />

    </section>

    <section className={styles.section} id="dluh" aria-labelledby="debt-title"><div className={styles.sectionHeading}><span className={styles.overline}>02 / FINANCOVÁNÍ</span><h2 id="debt-title">Jak se vyvíjí zadlužení?</h2><p>Finanční dluh tvoří půjčky a leasingy. Po odečtení hotovosti dostaneme čistý dluh; závazky vůči dodavatelům do něj nepatří.</p></div><DebtChart /><DebtMaturity />

    </section>

    <Ownership />
    <BusinessSummary />

    <details className={styles.dataDisclosure} id="archiv"><summary>Data a zdroje <span>Výkazy, metodika a srovnatelnost let</span></summary>    <div className={styles.disclosure}><strong>Rozsah dat</strong><p>Jádrem je konsolidovaná Rohlik Group a.s. Účetní rok končí 30. dubna: „2025“ tedy znamená 1. 5. 2024–30. 4. 2025. Nejstarší dohledané dokumenty (od roku 2016) patří jiným společnostem ve skupině. Bez ověření totožného rozsahu je do jedné finanční časové řady nespojujeme.</p></div>      <div className={styles.statement}><div><span className={styles.overline}>PODKLAD / AUDITOVANÁ ROZVAHA A VÝSLEDOVKA</span><h3>Dva srovnatelné roky</h3></div><div className={styles.tableScroll}><table><caption>Rohlik Group, IFRS, v milionech eur. Rok 2024 je opravené srovnání zveřejněné v závěrce 2025.</caption><thead><tr><th scope="col">Ukazatel · mil. EUR</th><th scope="col">30. 4. 2024 †</th><th scope="col">30. 4. 2025</th></tr></thead><tbody>{[
        ["Tržby", "revenue"], ["Hrubý zisk", "grossProfit"], ["Provozní výsledek", "operatingLoss"], ["Čistý výsledek", "netLoss"], ["Úročené půjčky", "borrowings"], ["Leasingové závazky", "leases"], ["Hotovost", "cash"], ["Čistý dluh", "netDebt"], ["Vlastní kapitál", "equity"],
      ].map(([label, key]) => <tr key={key}><th scope="row">{label}</th>{rohlikAudited.map((year) => <td key={year.endYear}>{decimal(year[key as keyof typeof year] as number)}</td>)}</tr>)}</tbody></table></div><p>† Opravené srovnání. Údaje z auditované konsolidované výroční zprávy, výsledovka s. 18, rozvaha s. 19, definice čistého dluhu s. 41. {source(rohlikSources.annual2025, "Otevřít originál")}</p></div>
      <div className={styles.resultStrip}><div><span>ČISTÁ ZTRÁTA 2024</span><strong>−€94,4 mil.</strong><small>auditované, opravené srovnání</small></div><div><span>ČISTÁ ZTRÁTA 2025</span><strong>−€92,6 mil.</strong><small>auditované</small></div><div><span>ČISTÁ ZTRÁTA 2026*</span><strong>−€66,1 mil.</strong><small>podle tiskového shrnutí výroční zprávy</small></div></div>
      <p className={styles.prose}>Pozor na změnu srovnání: tiskové shrnutí zprávy 2026 uvádí za předchozí rok ztrátu 94,3 mil. EUR, kdežto výkaz vydaný za rok končící v dubnu 2025 vykazuje 92,6 mil. EUR. Dokud nebude ověřeno vysvětlení rozdílu v poznámkách novější zprávy, nejde o bezvýhradně srovnatelnou řadu.</p>
      <p className={styles.prose}>Upravená EBITDA za rok 2026 podle tiskového shrnutí dosáhla +{decimal(rohlik2026Reported.adjustedEbitda)} mil. EUR a provozní peněžní tok +{decimal(rohlik2026Reported.operatingCashFlow)} mil. EUR. <strong>Upravená EBITDA není čistý zisk ani volný peněžní tok.</strong> Investice do skladů, odpisy, financování a leasingy jsou pro posouzení celého modelu dál zásadní. * Novější výsledek zde má nižší úroveň ověření než auditované tabulky 2024–25. {source(rohlikSources["2026Summary"], "Tiskové shrnutí")}</p>
      <div className={styles.explainGrid}><article><span>01</span><h3>Půjčky ≠ leasingy</h3><p>Leasing zachycuje mimo jiné práva užívat sklady a další aktiva. Je součástí finančního dluhu, ale z hlediska provozu i splatnosti se liší od bankovních úvěrů a dluhopisů.</p></article><article><span>02</span><h3>Čistý dluh ≠ všechny závazky</h3><p>Účetní závazky k dubnu 2025 činily 365,2 mil. EUR včetně obchodních závazků a dalších položek. Zaměnit tuto částku s čistým dluhem by zkreslilo odpověď.</p></article><article><span>03</span><h3>Růst si vyžádal kapitál</h3><p>Ve srovnání dubna 2024 a 2025 hrubý dluh vzrostl o 18,4 mil. EUR; podle pozdějšího tiskového shrnutí až na 319,4 mil. EUR v dubnu 2026. Detail nového dluhu je nutné číst v novější výroční zprávě.</p></article></div>    <section className={styles.section} aria-labelledby="archive-title"><div className={styles.sectionHeading}><span className={styles.overline}>05 / ZDROJOVÉ DOKUMENTY</span><h2 id="archive-title">Výkazy od počátků</h2><p>Rohlík vznikl v roce 2014. Ve veřejném archivu jsou dohledatelné výroční dokumenty provozní firmy a předchozího holdingu od roku 2016. Odkazy vedou přímo na jednotlivé zprávy; neznamená to jednu nepřerušenou auditovanou řadu za dnešní skupinu.</p></div><div className={styles.archive}>{historicalFilingArchive.map((item, index) => <a key={item.name} href={item.url} target="_blank" rel="noopener noreferrer"><span>{String(index + 1).padStart(2, "0")}</span><div><strong>{item.name}</strong><p>{item.explanation}</p></div><span aria-hidden="true">↗</span></a>)}</div><div className={styles.archiveNote}>K dalším primárním listinám: {source(rohlikSources.fundReports, "Archiv Rohlik.fund")} · {source(rohlikSources.bonds, "Archiv emitentů dluhopisů")}. První úplně srovnatelné období, starší vlastnické změny a nové zveřejněné výkazy je vhodné doplňovat po jednotlivých letech s kontrolou účetní jednotky.</div></section>
</details>
    <footer className={styles.footer}><strong>Stav rešerše · 3. 12. 2026</strong><p>Rohlik Group není veřejně obchodovaná. Úroveň ověření a období jsou uvedené u jednotlivých grafů.</p></footer>
  </main>;
}
