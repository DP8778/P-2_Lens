"use client";

import { useId, useRef, useState } from "react";
import { rohlikFlow as flow } from "@/lib/finance/rohlik-flow";
import { rohlikRevenueBreakdown2025 } from "@/lib/finance/rohlik-research";
import IncomeFlowDetail from "./IncomeFlowDetail";
import styles from "./IncomeFlowV2.module.css";

const s = flow.statement;
const revenue = rohlikRevenueBreakdown2025.byType;
const money = (n: number) =>
  `${new Intl.NumberFormat("cs-CZ", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n)} mil. EUR`;
const available = s.grossProfit + flow.otherIncome;
export const incomeFlowItems = {
  primary: {
    name: revenue[0].label,
    value: revenue[0].amount,
    note: "Souhrnná kategorie potravin, doručení a lékárny. Výkaz tyto tři části dále nerozděluje.",
  },
  services: {
    name: revenue[1].label,
    value: revenue[1].amount,
    note: "Ostatní služby vykázané samostatně v členění tržeb skupiny.",
  },
  premium: {
    name: revenue[2].label,
    value: revenue[2].amount,
    note: "Prémiové poplatky vykázané samostatně v členění tržeb skupiny.",
  },
  revenue: {
    name: "Tržby celkem",
    value: s.revenue,
    note: "Výnosy z prodeje zboží a služeb celé skupiny. Nejde o přijatou hotovost.",
  },
  totalIncome: {
    name: "Výnosy v tomto modelu",
    value: s.revenue + flow.otherIncome,
    note: "Tržby plus ostatní provozní výnosy a podíl na výsledku přidružených společností v tomto účetním srovnání.",
  },
  goods: {
    name: "Prodané zboží",
    value: s.costOfSales,
    note: "Pořizovací náklady na prodané zboží. Výkaz je dále nerozpadá podle sortimentu.",
  },
  gross: {
    name: "Hrubý zisk",
    value: s.grossProfit,
    note: "Tržby po odečtení nákladů na prodané zboží. Z této částky musí skupina pokrýt další náklady.",
  },
  income: {
    name: "Ostatní výnosy a podíl",
    value: flow.otherIncome,
    note: "Součet ostatních provozních výnosů a podílu na výsledku přidružených společností.",
  },
  otherOperating: {
    name: "Ostatní provozní výnosy",
    value: s.otherOperatingIncome,
    note: "Čistý provozní příspěvek podle auditované výsledovky; podíl na výsledku přidružených společností je vykázán samostatně.",
  },
  exceptional: {
    name: "Výjimečné položky",
    value: s.exceptionalItems,
    note: "Účetní náklad spojený s odměnami vázanými na akcie.",
  },
  operating: {
    name: "Provozní výsledek",
    value: s.operatingLoss,
    note: "Výsledek po provozních nákladech a výjimečných položkách, před čistým finančním dopadem a daní.",
  },
  finance: {
    name: "Finance, podíl a daň",
    value: s.netLoss - s.operatingLoss,
    note: "Čistý dopad financování, výsledku přidružených společností a daně. Liší se od širší skupiny „Finance, daň a další“ v toku tržeb.",
  },
  available: {
    name: "Na další náklady zbývá",
    value: available,
    note: "Hrubý zisk plus ostatní výnosy a podíl na výsledku přidružených společností. Jde o účetní srovnání, nikoliv hotovost.",
  },
  distribution: {
    name: "Prodej a distribuce",
    value: s.sellingAndDistribution,
    note: "Náklady na doručení a prodej zahrnují kurýry, zaměstnance, odpisy, provoz vozového parku a obaly.",
  },
  admin: {
    name: "Správa a administrativa",
    value: s.administrative,
    note: "Správa zahrnuje zaměstnance, IT a odborné služby či marketing.",
  },
  other: {
    name: "Finance, daň a další",
    value: flow.otherCosts,
    note: "Součet výjimečných položek, čistých finančních nákladů a daně.",
  },
  costs: {
    name: "Další náklady celkem",
    value: flow.totalCosts,
    note: "Prodej a distribuce, správa, výjimečné položky, čisté finanční náklady a daň.",
  },
  modelCosts: {
    name: "Náklady v tomto modelu",
    value: s.costOfSales + flow.totalCosts,
    note: "Prodané zboží a všechny další náklady použité v tomto účetním srovnání. Čistá ztráta už není další náklad.",
  },
  loss: {
    name: "Čistá ztráta",
    value: s.netLoss,
    note: "Výsledek po odečtení všech nákladů. Záporná částka znamená, že náklady převýšily výnosy. Nejde o peněžní tok.",
  },
};
const data = incomeFlowItems;
export type Key = keyof typeof incomeFlowItems;
const positions: { key: Key; x: number; y: number; tone: string; width?: number }[] = [
  { key: "primary", x: 30, y: 120, tone: "blue" },
  { key: "services", x: 30, y: 300, tone: "blue" },
  { key: "premium", x: 30, y: 420, tone: "blue" },
  { key: "revenue", x: 365, y: 240, tone: "teal", width: 205 },
  { key: "goods", x: 710, y: 140, tone: "amber" },
  { key: "gross", x: 710, y: 365, tone: "teal" },
  { key: "distribution", x: 1060, y: 180, tone: "slate", width: 215 },
  { key: "admin", x: 1060, y: 305, tone: "slate", width: 215 },
  { key: "other", x: 1060, y: 430, tone: "slate", width: 215 },
  { key: "loss", x: 1320, y: 310, tone: "red", width: 220 },
];
const unit = 120 / s.revenue;
const ribbon = (x1: number, x2: number, y1: number, y2: number, h: number) =>
  `M${x1} ${y1} C${x1 + 75} ${y1} ${x2 - 75} ${y2} ${x2} ${y2} V${y2 + h} C${x2 - 75} ${y2 + h} ${x1 + 75} ${y1 + h} ${x1} ${y1 + h}Z`;
const bands: { key: Key; target: Key; d: string; tone: string; value: number }[] = [
  {
    key: "primary",
    target: "revenue",
    value: revenue[0].amount,
    tone: "blue",
    d: ribbon(209, 375, 120, 240, revenue[0].amount * unit),
  },
  {
    key: "services",
    target: "revenue",
    value: revenue[1].amount,
    tone: "blue",
    d: ribbon(209, 375, 330, 240 + revenue[0].amount * unit, revenue[1].amount * unit),
  },
  {
    key: "premium",
    target: "revenue",
    value: revenue[2].amount,
    tone: "blue",
    d: ribbon(
      209,
      375,
      453,
      240 + (revenue[0].amount + revenue[1].amount) * unit,
      revenue[2].amount * unit,
    ),
  },
  {
    key: "revenue",
    target: "goods",
    value: s.costOfSales,
    tone: "amber",
    d: ribbon(559, 720, 240, 146, s.costOfSales * unit),
  },
  {
    key: "revenue",
    target: "gross",
    value: s.grossProfit,
    tone: "teal",
    d: ribbon(559, 720, 240 + s.costOfSales * unit, 394, s.grossProfit * unit),
  },
];

export default function IncomeFlowV2({
  embedded = false,
  selected: controlledSelection,
  onSelect,
}: {
  embedded?: boolean;
  selected?: Key | null;
  onSelect?: (key: Key | null) => void;
}) {
  const uid = useId().replace(/:/g, "");
  const [localSelection, setLocalSelection] = useState<Key | null>(null);
  const selected = onSelect ? (controlledSelection ?? null) : localSelection;
  const setSelected = (next: Key | null) => (onSelect ? onSelect(next) : setLocalSelection(next));
  const toggle = (id: Key) => setSelected(selected === id ? null : id);
  const active = selected ? data[selected] : null;
  const detailRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<HTMLElement>(null);
  const closeDetail = () => {
    graphRef.current
      ?.querySelector<HTMLButtonElement>(`button[data-flow-node="${selected}"]`)
      ?.focus();
    setSelected(null);
  };
  return (
    <section
      ref={graphRef}
      id="prehled"
      className={embedded ? styles.embedded : styles.card}
      aria-labelledby="income-flow-heading"
    >
      {!embedded && (
        <header className={styles.header}>
          <div>
            <span className={styles.eyebrow}>ROHLIK GROUP / AUDIT IFRS 2025</span>
            <h1 id="income-flow-heading">Od tržeb k výsledku.</h1>
            <p>Odkud pocházejí tržby, co stojí zboží a proč hospodaření končí ztrátou.</p>
          </div>
          <span>
            1. 5. 2024 – 30. 4. 2025
            <br />
            miliony EUR
          </span>
        </header>
      )}
      <figure>
        {embedded && (
          <div className={styles.mobileDigest}>
            <strong>Tržby {money(s.revenue)}</strong>
            <span>
              Po zboží zbývá {money(s.grossProfit)}. Konečný výsledek je {money(s.netLoss)}.
            </span>
            <small>
              Podrobný tok lze posouvat vodorovně; pro přímé srovnání zvol Výnosy a náklady.
            </small>
          </div>
        )}
        <div
          className={styles.viewport}
          role="region"
          aria-label="Graf hospodaření, na menší obrazovce jej lze posouvat vodorovně"
          tabIndex={0}
        >
          <div className={styles.canvas}>
            <svg
              className={styles.flows}
              viewBox="0 0 1570 580"
              preserveAspectRatio="none"
              role="group"
              aria-labelledby={`${uid}-title ${uid}-desc`}
            >
              <title id={`${uid}-title`}>
                Tržby, náklady a ztráta Rohlik Group v účetním roce 2025
              </title>
              <desc id={`${uid}-desc`}>
                Tržby {money(s.revenue)}: potraviny, doručení a lékárna {money(revenue[0].amount)},
                ostatní služby {money(revenue[1].amount)}, prémiové poplatky{" "}
                {money(revenue[2].amount)}. Prodané zboží {money(s.costOfSales)}. Hrubý zisk{" "}
                {money(s.grossProfit)}. Další náklady {money(flow.totalCosts)} přesahují hrubý zisk
                a ostatní výnosy; čistá ztráta je {money(flow.deficit)}.
              </desc>
              <defs>
                <linearGradient id={`${uid}-blue`}>
                  <stop stopColor="var(--flow-income-start, #0d988f)" />
                  <stop offset="1" stopColor="var(--flow-income-end, #31e2ce)" />
                </linearGradient>
                <linearGradient id={`${uid}-teal`}>
                  <stop stopColor="var(--flow-margin-start, #07948b)" />
                  <stop offset="1" stopColor="var(--flow-margin-end, #63dec8)" />
                </linearGradient>
                <linearGradient id={`${uid}-amber`}>
                  <stop stopColor="var(--flow-cost-start, #f9b46b)" />
                  <stop offset="1" stopColor="var(--flow-cost-end, #e2773b)" />
                </linearGradient>
              </defs>
              {bands.map((link, index) => (
                <g
                  key={index}
                  className={
                    selected && selected !== link.key && selected !== link.target
                      ? styles.faded
                      : styles.band
                  }
                >
                  <path d={link.d} fill={`url(#${uid}-${link.tone})`} className={styles.bandGlow} />
                  <path d={link.d} fill={`url(#${uid}-${link.tone})`} opacity=".78" />
                  <path
                    d={link.d}
                    className={styles.bandHit}
                    role="button"
                    tabIndex={0}
                    aria-label={`${data[link.key].name} → ${data[link.target].name}: ${money(link.value)}. Otevřít detail`}
                    aria-pressed={selected === (link.key === "revenue" ? link.target : link.key)}
                    aria-controls={embedded ? "overview-detail" : "income-flow-detail"}
                    onClick={() => toggle(link.key === "revenue" ? link.target : link.key)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggle(link.key === "revenue" ? link.target : link.key);
                      }
                    }}
                  />
                </g>
              ))}
              <path d="M898 414 C951 414 951 345 1038 345" className={styles.connector} />
              <path
                d="M1040 222 H1035 V472 H1040 M1035 222 H1062 M1035 347 H1062 M1035 472 H1062"
                className={styles.bracket}
              />
              <path
                d="M1275 222 C1300 222 1300 366 1320 366 M1275 347 C1300 347 1300 366 1320 366 M1275 472 C1300 472 1300 366 1320 366"
                className={styles.resultConnector}
              />
            </svg>
            <button
              type="button"
              data-flow-node="income"
              data-metric-id="income"
              aria-pressed={selected === "income"}
              className={styles.otherIncome}
              onClick={() => toggle("income")}
              aria-controls={embedded ? "overview-detail" : "income-flow-detail"}
            >
              + {money(flow.otherIncome)} · ostatní výnosy
            </button>
            {positions.map(({ key, x, y, tone, width }) => (
              <button
                key={key}
                data-flow-node={key}
                data-metric-id={key}
                type="button"
                className={`${styles.node} ${styles[tone]} ${key === "primary" ? styles.primary : ""} ${key === "revenue" ? styles.revenueNode : ""} ${selected === key ? styles.selected : ""}`}
                style={{
                  left: `${(x / 1570) * 100}%`,
                  top: `calc(${y}px * var(--flow-density, 1))`,
                  width: `${((width ?? 190) / 1570) * 100}%`,
                }}
                onClick={() => toggle(key)}
                aria-label={`${data[key].name}: ${money(data[key].value)}. Otevřít detail`}
                aria-pressed={selected === key}
                aria-controls={embedded ? "overview-detail" : "income-flow-detail"}
              >
                <span>{data[key].name}</span>
                <strong>{money(data[key].value)}</strong>
              </button>
            ))}
            <button
              type="button"
              data-flow-node="costs"
              data-metric-id="costs"
              aria-pressed={selected === "costs"}
              className={styles.costSum}
              onClick={() => toggle("costs")}
              aria-controls={embedded ? "overview-detail" : "income-flow-detail"}
            >
              Další náklady celkem <strong>{money(flow.totalCosts)}</strong>
            </button>
            <p className={styles.stageNote}>
              Šířky barevných toků odpovídají vykázaným částkám. Pravá část představuje výpočet, ne
              tok hotovosti.
            </p>
          </div>
        </div>
        {!embedded && (
          <div ref={detailRef} id="income-flow-detail" aria-live="polite">
            {active && selected ? (
              <IncomeFlowDetail
                key={selected}
                selected={selected}
                name={active.name}
                value={active.value}
                note={active.note}
                onSelect={setSelected}
                onClose={closeDetail}
                focusOnOpen
              />
            ) : (
              <div className={styles.emptyHint}>
                <p>Vyber položku v grafu pro rozpad částky a zdroj.</p>
              </div>
            )}
          </div>
        )}
        <figcaption className={styles.caption}>
          <span>
            <a href={s.source} target="_blank" rel="noopener noreferrer">
              Výsledovka 2025 ↗
            </a>
            <a href={rohlikRevenueBreakdown2025.source} target="_blank" rel="noopener noreferrer">
              Členění tržeb ↗
            </a>
          </span>
        </figcaption>
        {embedded && (
          <details className={styles.flowTable}>
            <summary>Tok tržeb v tabulce</summary>
            <table>
              <caption>Rohlik Group · FY2025 · mil. EUR. Součty a mezisoučty se nesčítají.</caption>
              <thead>
                <tr>
                  <th scope="col">Položka</th>
                  <th scope="col">Hodnota</th>
                </tr>
              </thead>
              <tbody>
                {[...positions.map((p) => p.key), "income" as const].map((key) => (
                  <tr key={key}>
                    <th scope="row">{data[key].name}</th>
                    <td>{money(data[key].value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        )}
      </figure>
    </section>
  );
}
