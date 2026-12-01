import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/getDictionary";
import { historicalFilingArchive, rohlik2026Reported, rohlikAudited, rohlikCostDetails2025, rohlikIncomeStatement2025, rohlikOwners2024, rohlikRevenue, rohlikRevenueBreakdown2025, rohlikSources } from "@/lib/finance/rohlik-research";
import styles from "./page.module.css";

const decimal = (n: number, digits = 1) => new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);
const source = (href: string, label: string) => <a href={href} target="_blank" rel="noopener noreferrer" className={styles.sourceLink}>{label} ↗</a>;

function RevenueChart() {
  return <figure className={styles.figure}>
    <div className={styles.figureTop}><div><span className={styles.overline}>01 / VÝVOJ</span><h3>Tržby skupiny</h3></div><span>mil. EUR · rok končící 30. dubna</span></div>
    <div className={styles.revenueChart} role="img" aria-label="Tržby v milionech eur: 2020 172, 2021 326, 2022 498, 2023 633, 2024 830,6, 2025 1114,4 a 2026 přibližně 1480. Starší hodnoty jsou manažerské údaje, roky 2024 a 2025 auditované, rok 2026 je údaj zveřejněný společností.">
      <div className={styles.gridLines} aria-hidden="true"><span>1 500</span><span>1 000</span><span>500</span><span>0</span></div>
      <div className={styles.revenueBars}>{rohlikRevenue.map((point) => <div className={styles.revenueColumn} key={point.endYear}>
        <strong>{decimal(point.millionEur, point.endYear <= 2023 || point.endYear === 2026 ? 0 : 1)}</strong>
        <div className={`${styles.revenueBar} ${point.evidence === "audited" ? styles.audited : point.evidence === "company-summary" ? styles.latest : styles.management}`} style={{ height: `calc((100% - 55px) * ${point.millionEur / 1500})` }} />
        <span>{point.endYear}</span></div>)}</div>
    </div>
    <figcaption className={styles.caption}><span>2020–23: manažerská řada z firemní prezentace · 2024–25: audit IFRS · 2026: údaj společnosti za poslední fiskální rok. Změny struktury skupiny a účetních metod omezují přímé srovnání.</span><span>{source(rohlikSources.overview, "Prezentace")}{source(rohlikSources.annual2025, "Závěrka 2025")}{source(rohlikSources.company2026, "Údaj 2026")}</span></figcaption>
  </figure>;
}

type WaterfallStep = {
  label: string;
  shortLabel: string[];
  kind: "total" | "change" | "subtotal";
  amount: number;
  start: number;
  end: number;
};

function EarningsFlow() {
  const statement = rohlikIncomeStatement2025;
  const steps: WaterfallStep[] = [
    {
      label: "Tržby",
      shortLabel: ["Tržby"],
      kind: "total",
      amount: statement.revenue,
      start: 0,
      end: statement.revenue,
    },
    {
      label: "Náklady na zboží",
      shortLabel: ["Nákup", "zboží"],
      kind: "change",
      amount: -statement.costOfSales,
      start: statement.revenue,
      end: statement.grossProfit,
    },
    {
      label: "Hrubý zisk",
      shortLabel: ["Hrubý", "zisk"],
      kind: "subtotal",
      amount: statement.grossProfit,
      start: 0,
      end: statement.grossProfit,
    },
    {
      label: "Prodej a distribuce",
      shortLabel: ["Prodej a", "distribuce"],
      kind: "change",
      amount: -statement.sellingAndDistribution,
      start: statement.grossProfit,
      end: statement.grossProfit - statement.sellingAndDistribution,
    },
    {
      label: "Správa",
      shortLabel: ["Správa"],
      kind: "change",
      amount: -statement.administrative,
      start: statement.grossProfit - statement.sellingAndDistribution,
      end: statement.operatingProfitBeforeExceptional - statement.otherOperatingIncome,
    },
    {
      label: "Ostatní provozní výnosy",
      shortLabel: ["Ostatní", "provozní"],
      kind: "change",
      amount: statement.otherOperatingIncome,
      start: statement.operatingProfitBeforeExceptional - statement.otherOperatingIncome,
      end: statement.operatingProfitBeforeExceptional,
    },
    {
      label: "Výjimečné položky",
      shortLabel: ["Výjimečné", "položky"],
      kind: "change",
      amount: statement.exceptionalItems,
      start: statement.operatingProfitBeforeExceptional,
      end: statement.operatingLoss,
    },
    {
      label: "Provozní výsledek",
      shortLabel: ["Provozní", "výsledek"],
      kind: "subtotal",
      amount: statement.operatingLoss,
      start: 0,
      end: statement.operatingLoss,
    },
    {
      label: "Finance, podíl a daň",
      shortLabel: ["Finance a", "daň"],
      kind: "change",
      amount: statement.netLoss - statement.operatingLoss,
      start: statement.operatingLoss,
      end: statement.netLoss,
    },
    {
      label: "Čistý výsledek",
      shortLabel: ["Čistý", "výsledek"],
      kind: "total",
      amount: statement.netLoss,
      start: 0,
      end: statement.netLoss,
    },
  ];
  const plot = { x: 70, y: 34, width: 995, height: 282, min: -130, max: 1200 };
  const y = (value: number) => plot.y + ((plot.max - value) / (plot.max - plot.min)) * plot.height;
  const step = plot.width / steps.length;
  const barWidth = 48;
  const ticks = [1000, 750, 500, 250, 0, -100];
  return (
    <section className={styles.moneyFlow} id="tok-penez" aria-labelledby="money-flow-title">
      <div className={styles.flowHeading}>
        <div>
          <span className={styles.overline}>02 / TRŽBY A NÁKLADY</span>
          <h2 id="money-flow-title">Jak se tržby promění ve výsledek</h2>
        </div>
        <p>
          Začínáme tržbami z hlavní činnosti — online supermarketu. Potom sledujeme hlavní náklady
          až k provoznímu a čistému výsledku.
        </p>
      </div>
      <div className={styles.revenueSource}>
        <div className={styles.sourceIntro}>
          <span className={styles.sourceIcon} aria-hidden="true">
            ↗
          </span>
          <div>
            <span className={styles.overline}>HLAVNÍ ČINNOST SKUPINY</span>
            <strong>Online supermarket</strong>
            <small>Prodej potravin, doručení a zákaznická podpora</small>
          </div>
        </div>
        <span className={styles.sourceArrow} aria-hidden="true">
          →
        </span>
        <div className={styles.sourceTotal}>
          <span>TRŽBY SKUPINY · 2025</span>
          <strong>
            €1 114,4 <small>mil.</small>
          </strong>
          <small>auditováno · rok končící 30. dubna</small>
        </div>
        <div className={styles.revenueMix}>
          <div className={styles.revenueMixHeading}>
            <div><span className={styles.overline}>SKLADBA TRŽEB PODLE TYPU</span><small>mil. EUR · rok končící 30. 4. 2025</small></div>
            {source(rohlikRevenueBreakdown2025.source, "Rozpad v auditu · s. 24")}
          </div>
          <div className={styles.revenueTypeList}>
            {rohlikRevenueBreakdown2025.byType.map((item, index) => <div className={styles.revenueType} key={item.label}>
              <div className={styles.revenueTypeLabel}><span>{item.label}</span><strong>€{decimal(item.amount)} <small>· {decimal(item.amount / rohlikIncomeStatement2025.revenue * 100)} %</small></strong></div>
              <div className={styles.revenueTypeTrack}><i className={index === 0 ? styles.revenueMain : styles.revenueOther} style={{ width: `${item.amount / rohlikIncomeStatement2025.revenue * 100}%` }} /></div>
            </div>)}
          </div>
          <div className={styles.regionMix}><span>Tržby podle zemí</span><div>{rohlikRevenueBreakdown2025.byRegion.map((item) => <span key={item.label}><strong>{item.label}</strong> {decimal(item.amount / rohlikIncomeStatement2025.revenue * 100)} %</span>)}</div></div>
          <p className={styles.sourceNote}>Kategorie „potraviny“ v sobě zahrnuje také poplatek za doručení a lékárnu. Výkaz je samostatně nerozděluje.</p>
        </div>
      </div>
      <figure className={`${styles.figure} ${styles.waterfallFigure}`}>
        <div className={styles.figureTop}>
          <div>
            <span className={styles.overline}>VÝSLEDOVKA · AUDIT IFRS</span>
            <h3>Od tržeb k čistému výsledku</h3>
          </div>
          <span>mil. EUR · k 30. 4. 2025</span>
        </div>
        <div className={styles.waterfallScroll}>
          <svg
            className={styles.waterfall}
            viewBox="0 0 1100 405"
            role="img"
            aria-labelledby="waterfall-title waterfall-desc"
          >
            <title id="waterfall-title">Waterfall výsledovky Rohlik Group za rok 2025</title>
            <desc id="waterfall-desc">
              Z tržeb 1 114,4 milionu eur po nákladech na zboží zůstává hrubý zisk 389,4 milionu. Po
              nákladech na distribuci, správu, výjimečných položkách a financování vykázala skupina
              čistou ztrátu 92,6 milionu eur.
            </desc>
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={plot.x}
                  x2={plot.x + plot.width}
                  y1={y(tick)}
                  y2={y(tick)}
                  className={tick === 0 ? styles.zeroLine : styles.chartGrid}
                />
                <text x={plot.x - 12} y={y(tick) + 4} textAnchor="end" className={styles.axisLabel}>
                  {tick < 0 ? `−${Math.abs(tick)}` : tick.toLocaleString("cs-CZ")}
                </text>
              </g>
            ))}
            {steps.map((item, index) => {
              const x = plot.x + step * index + (step - barWidth) / 2;
              const topValue = Math.max(item.start, item.end);
              const bottomValue = Math.min(item.start, item.end);
              const barY = y(topValue);
              const height = Math.max(2, y(bottomValue) - barY);
              const tone =
                item.kind === "total"
                  ? index === steps.length - 1
                    ? styles.waterfallLoss
                    : styles.waterfallRevenue
                  : item.kind === "subtotal"
                    ? styles.waterfallSubtotal
                    : item.amount < 0
                      ? styles.waterfallCost
                      : styles.waterfallGain;
              const displayValue = `${item.amount < 0 ? "−" : item.kind === "change" ? "+" : ""}${decimal(Math.abs(item.amount), 1)}`;
              const valueY =
                height > 28 && item.kind === "change" ? barY + height / 2 + 4 : barY - 8;
              const valueClass =
                height > 28 && item.kind === "change"
                  ? `${styles.barValue} ${styles.barValueInside}`
                  : styles.barValue;
              return (
                <g key={item.label}>
                  {index > 0 && item.kind === "change" && (
                    <line
                      x1={plot.x + step * (index - 1) + (step + barWidth) / 2}
                      x2={x}
                      y1={y(item.start)}
                      y2={y(item.start)}
                      className={styles.connector}
                    />
                  )}
                  <rect x={x} y={barY} width={barWidth} height={height} rx="4" className={tone} />
                  <text x={x + barWidth / 2} y={valueY} textAnchor="middle" className={valueClass}>
                    {displayValue}
                  </text>
                  <text
                    x={x + barWidth / 2}
                    y="343"
                    textAnchor="middle"
                    className={styles.categoryLabel}
                  >
                    {item.shortLabel.map((line, lineIndex) => (
                      <tspan key={line} x={x + barWidth / 2} dy={lineIndex === 0 ? 0 : 14}>
                        {line}
                      </tspan>
                    ))}
                  </text>
                </g>
              );
            })}
            <text x="1065" y="392" textAnchor="end" className={styles.axisLabel}>
              Výsledek se průběžně snižuje o náklady
            </text>
          </svg>
        </div>
        <figcaption className={styles.chartNote}>
          <span>
            Zahrnuje výjimečné položky, finanční náklady, podíl na výsledku přidružených společností
            a daň. Částka „finance a daň“ je jejich čistý souhrnný dopad v tomto zjednodušeném
            pohledu.
          </span>
          <span>{source(rohlikIncomeStatement2025.source, "Auditovaná výsledovka · s. 18")}</span>
        </figcaption>
      </figure>
      <div className={styles.costSection}>
        <div className={styles.costHeading}>
          <div>
            <span className={styles.overline}>DETAIL NÁKLADŮ · 2025</span>
            <h3>Kam peníze odcházejí</h3>
          </div>
          <p>
            Náklad na prodané zboží tvoří největší položku. Audit dále rozepisuje výdaje na doručení
            a správu — včetně kurýrů, mezd, vozového parku, skladů i marketingu.
          </p>
        </div>
        <div className={styles.costGrid}>
          <article className={`${styles.costCard} ${styles.costOfSales}`}>
            <span className={styles.costEyebrow}>01 / PRODANÉ ZBOŽÍ</span>
            <strong className={styles.costTotal}>
              €724,9 <small>mil.</small>
            </strong>
            <span className={styles.costShare}>65,0 % tržeb</span>
            <div className={styles.costTrack}>
              <i
                style={{
                  width: `${(rohlikIncomeStatement2025.costOfSales / rohlikIncomeStatement2025.revenue) * 100}%`,
                }}
              />
            </div>
            <p>
              Náklad na zboží, které skupina prodala zákazníkům. Výkaz tuto položku dále
              nerozepisuje podle sortimentu nebo dodavatelů.
            </p>
            <small className={styles.costSource}>
              {source(rohlikIncomeStatement2025.source, "Výsledovka · s. 18")}
            </small>
          </article>
          <CostDetailCard
            title="Doručení a distribuce"
            index="02"
            total={rohlikIncomeStatement2025.sellingAndDistribution}
            items={rohlikCostDetails2025.sellingAndDistribution}
            sourceHref={rohlikCostDetails2025.source}
            sourceLabel="Poznámka 9.4 · s. 44"
          />
          <CostDetailCard
            title="Správa a administrativa"
            index="03"
            total={rohlikIncomeStatement2025.administrative}
            items={rohlikCostDetails2025.administrative}
            sourceHref={rohlikCostDetails2025.source}
            sourceLabel="Poznámka 9.5 · s. 44"
          />
        </div>
        <p className={styles.costCaveat}>
          Částky jsou v milionech EUR. Podíly vyjadřují poměr k tržbám skupiny, nikoli marži
          jednotlivé služby. Přepočet i členění vychází z auditované konsolidované výroční zprávy za
          rok končící 30. 4. 2025.
        </p>
      </div>
    </section>
  );
}

function CostDetailCard({
  title,
  index,
  total,
  items,
  sourceHref,
  sourceLabel,
}: {
  title: string;
  index: string;
  total: number;
  items: ReadonlyArray<{ label: string; amount: number }>;
  sourceHref: string;
  sourceLabel: string;
}) {
  const max = Math.max(...items.map((item) => item.amount));
  return (
    <article className={styles.costCard}>
      <div className={styles.costCardHead}>
        <div>
          <span className={styles.costEyebrow}>{index} / NÁKLADOVÁ SKUPINA</span>
          <h4>{title}</h4>
        </div>
        <div className={styles.costCardTotal}>
          <strong>€{decimal(total)}</strong>
          <small>mil. · {decimal((total / rohlikIncomeStatement2025.revenue) * 100)} % tržeb</small>
        </div>
      </div>
      <div className={styles.costItems}>
        {items.map((item) => (
          <div className={styles.costItem} key={item.label}>
            <div className={styles.costItemLabel}>
              <span>{item.label}</span>
              <strong>{decimal(item.amount)}</strong>
            </div>
            <div className={styles.costItemTrack}>
              <i style={{ width: `${Math.max(1.3, (item.amount / max) * 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
      <small className={styles.costSource}>{source(sourceHref, sourceLabel)}</small>
    </article>
  );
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
  return <section className={styles.section} id="vlastnictvi" aria-labelledby="ownership-title"><div className={styles.sectionHeading}><span className={styles.overline}>04 / VLASTNICTVÍ</span><h2 id="ownership-title">Kdo Rohlik vlastní?</h2><p>Tomáš Čupr je zakladatel a přes své společnosti nejvýznamnější doložený akcionář. Přesná aktuální procenta se mohou měnit při úpisu nových akcií. Proto níže ukazujeme dvě datované podoby, nikoli neověřený „dnešní“ cap table.</p></div>
    <div className={styles.ownerLayout}><div className={styles.ownerCard}><span>PROSPEKT DLUHOPISŮ · 2024</span><h3>Rozdělení základního kapitálu</h3><div className={styles.ownerRows}>{rohlikOwners2024.map((owner) => <div key={owner.name} className={styles.ownerRow}><div><span>{owner.name}</span><strong>{decimal(owner.percentage, 2)} %</strong></div><div className={styles.ownerTrack}><i style={{ width: `${owner.percentage / 45 * 100}%` }} /></div></div>)}</div>{source(rohlikSources.prospectus, "Prospekt · tabulka akcionářů")}</div>
      <div className={styles.ownerSide}><span>POZDĚJŠÍ DOKUMENT · 30. 4. 2025</span><strong>32,07 %</strong><p>přímý podíl Rohlik.cz investment a.s. v Rohlik Group podle konsolidované výroční zprávy. Zpráva dalšího financujícího subjektu kreslí vedle něj 11,42% podíl držený Rohlik Growth SICAV; holding Tomáše Čupra vlastní 50,01 % tohoto fondu.</p><p>Podíly různých právnických osob nelze bez dalšího sečíst a vydávat za Čuprův čistý ekonomický podíl. V roce 2026 došlo k dalšímu navýšení kapitálu; aktuální úplný seznam všech vlastníků a tříd akcií zde není ověřen.</p>{source(`${rohlikSources.annual2025}#page=42`, "Výroční zpráva 2025")}{source(rohlikSources.ownership2025, "Schéma 2025")}</div></div>
  </section>;
}

export default async function RohlikPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const latestAudited = rohlikAudited[1];
  return <main className={styles.page}>
    <Link href={`/${lang}/markets`} className={styles.back}>← Markets</Link>
    <header className={styles.hero}><div className={styles.heroMeta}><span>MARKETS / COMPANY DEEP DIVE</span><span>NEVEŘEJNĚ OBCHODOVANÁ SKUPINA · IČO 09960678</span></div><div className={styles.heroMain}><div><div className={styles.mark}>R<span>.</span></div><h1>Rohlik<span>.</span></h1><p>Jak roste evropský online supermarket — a kolik kapitálu ten růst stojí?</p></div><div className={styles.heroAside}><span>ČÍST V KONTEXTU</span><p>Tržby rostou. Účetní ztráta se zmenšuje. Finanční dluh zároveň stoupá. Tato stránka odděluje doložená čísla od domněnek o budoucí ziskovosti.</p></div></div><nav className={styles.toc} aria-label="Obsah stránky"><a href="#vykonnost">Růst</a><a href="#tok-penez">Výsledovka</a><a href="#dluh">Bilance</a><a href="#vlastnictvi">Akcionáři</a><a href="#archiv">Výkazy</a></nav></header>

    <div className={styles.disclosure}><strong>Rozsah dat</strong><p>Jádrem je konsolidovaná Rohlik Group a.s. Účetní rok končí 30. dubna: „2025“ tedy znamená 1. 5. 2024–30. 4. 2025. Nejstarší dohledané dokumenty (od roku 2016) patří jiným společnostem ve skupině. Bez ověření totožného rozsahu je do jedné finanční časové řady nespojujeme.</p></div>

    <section className={styles.section} id="vykonnost" aria-labelledby="performance-title"><div className={styles.sectionHeading}><span className={styles.overline}>01 / VÝKONNOST</span><h2 id="performance-title">Růst je vidět. Zisk zatím ne.</h2><p>Za rok končící v dubnu 2025 skupina vykázala tržby 1,114 mld. EUR, hrubý zisk 389 mil. EUR a čistou ztrátu 92,6 mil. EUR. Zveřejněná hodnota tržeb za rok končící v dubnu 2026 je zhruba 1,48 mld. EUR.</p></div>
      <div className={styles.kpis}><div><span>TRŽBY · 2025 / AUDIT</span><strong>€1,114<span> mld.</span></strong><small>+34,2 % proti opravenému srovnání 2024</small></div><div><span>HRUBÁ MARŽE · 2025 / VÝPOČET</span><strong>{decimal(latestAudited.grossProfit / latestAudited.revenue * 100)}<span> %</span></strong><small>389,4 mil. EUR hrubého zisku / 1 114,4 mil. EUR tržeb</small></div><div><span>ČISTÝ VÝSLEDEK · 2025 / AUDIT</span><strong className={styles.negative}>−€92,6<span> mil.</span></strong><small>Provozní výsledek: ztráta 72,8 mil. EUR</small></div></div>
      <RevenueChart />
      <EarningsFlow />
      <div className={styles.statement}><div><span className={styles.overline}>PODKLAD / AUDITOVANÁ ROZVAHA A VÝSLEDOVKA</span><h3>Dva srovnatelné roky</h3></div><div className={styles.tableScroll}><table><caption>Rohlik Group, IFRS, v milionech eur. Rok 2024 je opravené srovnání zveřejněné v závěrce 2025.</caption><thead><tr><th scope="col">Ukazatel · mil. EUR</th><th scope="col">30. 4. 2024 †</th><th scope="col">30. 4. 2025</th></tr></thead><tbody>{[
        ["Tržby", "revenue"], ["Hrubý zisk", "grossProfit"], ["Provozní výsledek", "operatingLoss"], ["Čistý výsledek", "netLoss"], ["Úročené půjčky", "borrowings"], ["Leasingové závazky", "leases"], ["Hotovost", "cash"], ["Čistý dluh", "netDebt"], ["Vlastní kapitál", "equity"],
      ].map(([label, key]) => <tr key={key}><th scope="row">{label}</th>{rohlikAudited.map((year) => <td key={year.endYear}>{decimal(year[key as keyof typeof year] as number)}</td>)}</tr>)}</tbody></table></div><p>† Opravené srovnání. Údaje z auditované konsolidované výroční zprávy, výsledovka s. 18, rozvaha s. 19, definice čistého dluhu s. 41. {source(rohlikSources.annual2025, "Otevřít originál")}</p></div>
      <div className={styles.resultStrip}><div><span>ČISTÁ ZTRÁTA 2024</span><strong>−€94,4 mil.</strong><small>auditované, opravené srovnání</small></div><div><span>ČISTÁ ZTRÁTA 2025</span><strong>−€92,6 mil.</strong><small>auditované</small></div><div><span>ČISTÁ ZTRÁTA 2026*</span><strong>−€66,1 mil.</strong><small>podle tiskového shrnutí výroční zprávy</small></div></div>
      <p className={styles.prose}>Pozor na změnu srovnání: tiskové shrnutí zprávy 2026 uvádí za předchozí rok ztrátu 94,3 mil. EUR, kdežto výkaz vydaný za rok končící v dubnu 2025 vykazuje 92,6 mil. EUR. Dokud nebude ověřeno vysvětlení rozdílu v poznámkách novější zprávy, nejde o bezvýhradně srovnatelnou řadu.</p>
      <p className={styles.prose}>Upravená EBITDA za rok 2026 podle tiskového shrnutí dosáhla +{decimal(rohlik2026Reported.adjustedEbitda)} mil. EUR a provozní peněžní tok +{decimal(rohlik2026Reported.operatingCashFlow)} mil. EUR. <strong>Upravená EBITDA není čistý zisk ani volný peněžní tok.</strong> Investice do skladů, odpisy, financování a leasingy jsou pro posouzení celého modelu dál zásadní. * Novější výsledek zde má nižší úroveň ověření než auditované tabulky 2024–25. {source(rohlikSources["2026Summary"], "Tiskové shrnutí")}</p>
    </section>

    <section className={styles.section} id="dluh" aria-labelledby="debt-title"><div className={styles.sectionHeading}><span className={styles.overline}>03 / BILANCE</span><h2 id="debt-title">Co znamená „je v dluhu“?</h2><p>V dubnu 2025 skupina vykázala 80,7 mil. EUR úročených půjček a 138,7 mil. EUR leasingových závazků. Po odečtení hotovosti 41,6 mil. EUR vychází čistý dluh 177,8 mil. EUR podle definice samotné skupiny. To není součet všech jejích závazků.</p></div><DebtChart />
      <div className={styles.explainGrid}><article><span>01</span><h3>Půjčky ≠ leasingy</h3><p>Leasing zachycuje mimo jiné práva užívat sklady a další aktiva. Je součástí finančního dluhu, ale z hlediska provozu i splatnosti se liší od bankovních úvěrů a dluhopisů.</p></article><article><span>02</span><h3>Čistý dluh ≠ všechny závazky</h3><p>Účetní závazky k dubnu 2025 činily 365,2 mil. EUR včetně obchodních závazků a dalších položek. Zaměnit tuto částku s čistým dluhem by zkreslilo odpověď.</p></article><article><span>03</span><h3>Růst si vyžádal kapitál</h3><p>Ve srovnání dubna 2024 a 2025 hrubý dluh vzrostl o 18,4 mil. EUR; podle pozdějšího tiskového shrnutí až na 319,4 mil. EUR v dubnu 2026. Detail nového dluhu je nutné číst v novější výroční zprávě.</p></article></div>
    </section>

    <Ownership />

    <section className={styles.section} id="archiv" aria-labelledby="archive-title"><div className={styles.sectionHeading}><span className={styles.overline}>05 / ZDROJOVÉ DOKUMENTY</span><h2 id="archive-title">Výkazy od počátků</h2><p>Rohlík vznikl v roce 2014. Ve veřejném archivu jsou dohledatelné výroční dokumenty provozní firmy a předchozího holdingu od roku 2016. Odkazy vedou přímo na jednotlivé zprávy; neznamená to jednu nepřerušenou auditovanou řadu za dnešní skupinu.</p></div><div className={styles.archive}>{historicalFilingArchive.map((item, index) => <a key={item.name} href={item.url} target="_blank" rel="noopener noreferrer"><span>{String(index + 1).padStart(2, "0")}</span><div><strong>{item.name}</strong><p>{item.explanation}</p></div><span aria-hidden="true">↗</span></a>)}</div><div className={styles.archiveNote}>K dalším primárním listinám: {source(rohlikSources.fundReports, "Archiv Rohlik.fund")} · {source(rohlikSources.bonds, "Archiv emitentů dluhopisů")}. První úplně srovnatelné období, starší vlastnické změny a nové zveřejněné výkazy je vhodné doplňovat po jednotlivých letech s kontrolou účetní jednotky.</div></section>
    <footer className={styles.footer}><strong>Jak číst tuto stránku</strong><p>Údaje představují historické výkazy a datované firemní materiály. Nejde o cenu akcií: Rohlik Group není veřejně obchodovaná na burze. Tiskové hodnoty 2026 a starší manažerská řada jsou označeny odlišně od auditovaných výkazů. Stav rešerše: 1. 12. 2026.</p></footer>
  </main>;
}
