"use client";

import { useId, useState } from "react";
import { rohlikFlow as flow } from "@/lib/finance/rohlik-flow";
import { rohlikRevenueBreakdown2025 } from "@/lib/finance/rohlik-research";
import styles from "./IncomeFlow.module.css";

const amount = (n: number) =>
  `${new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(n)} mil. EUR`;
const s = flow.statement;
const revenueTypes = rohlikRevenueBreakdown2025.byType;
// A single scale and stacked attachment points keep ribbon widths additive.
const scale = 200 / s.revenue;
const nodes = [
  { id: "primary", label: revenueTypes[0].label, value: revenueTypes[0].amount, x: 12, y: 120 },
  { id: "services", label: revenueTypes[1].label, value: revenueTypes[1].amount, x: 12, y: 365 },
  { id: "premium", label: revenueTypes[2].label, value: revenueTypes[2].amount, x: 12, y: 440 },
  { id: "revenue", label: "Tržby celkem", value: s.revenue, x: 310, y: 180 },
  { id: "gross", label: "Hrubý zisk", value: s.grossProfit, x: 610, y: 120 },
  { id: "goods", label: "Prodané zboží", value: s.costOfSales, x: 610, y: 295 },
];
const items = [
  ...nodes,
  { id: "available", label: "Na další náklady zbývá", value: s.grossProfit + flow.otherIncome },
  { id: "income", label: "Ostatní výnosy a podíl", value: flow.otherIncome },
  { id: "costs", label: "Další náklady", value: flow.totalCosts },
  { id: "distribution", label: "Prodej a distribuce", value: s.sellingAndDistribution },
  { id: "admin", label: "Správa a administrativa", value: s.administrative },
  { id: "other", label: "Finance, daň a další", value: flow.otherCosts },
  { id: "loss", label: "Čistá ztráta", value: s.netLoss },
];
const links = [
  { from: "primary", to: "revenue", value: revenueTypes[0].amount, sy: 120, ty: 180 },
  {
    from: "services",
    to: "revenue",
    value: revenueTypes[1].amount,
    sy: 365,
    ty: 180 + revenueTypes[0].amount * scale,
  },
  {
    from: "premium",
    to: "revenue",
    value: revenueTypes[2].amount,
    sy: 440,
    ty: 180 + (revenueTypes[0].amount + revenueTypes[1].amount) * scale,
  },
  { from: "revenue", to: "gross", value: s.grossProfit, sy: 180, ty: 120 },
  { from: "revenue", to: "goods", value: s.costOfSales, sy: 180 + s.grossProfit * scale, ty: 295 },
];

const explanations: Record<string, string> = {
  available:
    "Hrubý zisk po nákladech na zboží plus ostatní provozní výnosy a podíl na výsledku přidružených společností. Tento součet porovnáváme s dalšími náklady; nejde o disponibilní hotovost.",
  primary:
    "Souhrnná kategorie potravin, doručení a lékárny. Výkaz tyto tři části dále nerozděluje.",
  services: "Ostatní služby vykázané samostatně v členění tržeb skupiny.",
  premium: "Prémiové poplatky vykázané samostatně v členění tržeb skupiny.",
  revenue:
    "Tržby z prodeje zboží a služeb celé skupiny. Jde o výnosy ve výsledovce, nikoli o přijatou hotovost.",
  goods:
    "Pořizovací náklady na prodané zboží. Výkaz neuvádí jejich detailní rozpad podle sortimentu.",
  gross:
    "Tržby po odečtení nákladů na prodané zboží. Z této částky musí skupina pokrýt provoz, správu a další položky.",
  income:
    "Ostatní provozní výnosy a podíl na výsledku přidružených společností. Jsou to dvě odlišné položky spojené zde pouze pro přehlednost.",
  loss: "Výsledek po odečtení všech nákladů: hrubý zisk plus ostatní výnosy a podíl minus další náklady. Záporná částka znamená, že náklady převýšily výnosy. Nejde o tok peněz ani zdroj financování.",
  costs:
    "Součet prodeje a distribuce, správy, výjimečných položek, čistých finančních nákladů a daně.",
  distribution:
    "Náklady na doručení a prodej zahrnují například kurýry, zaměstnance, odpisy, provoz vozového parku a obaly. Podrobný rozpis je níže v sekci výsledovky.",
  admin:
    "Správa zahrnuje například zaměstnance, IT a odborné služby či marketing. Podrobný rozpis je níže v sekci výsledovky.",
  other:
    "Čistý souhrn výjimečných položek, finančních nákladů po odečtení výnosů a daňového nákladu. Nejde o jedinou kategorii provozních výdajů.",
};

export default function IncomeFlow() {
  const gradientId = useId().replace(/:/g, "");
  const [selected, setSelected] = useState<string | null>(null);
  const active = items.find((node) => node.id === selected);
  const choose = (id: string) => setSelected((current) => (current === id ? null : id));
  return (
    <section id="prehled" className={styles.card} aria-labelledby="income-flow-heading">
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>ROHLIK GROUP · AUDIT IFRS 2025</span>
          <h1 id="income-flow-heading">Rohlik: od tržeb k výsledku</h1>
        </div>
        <span>1. 5. 2024 – 30. 4. 2025 · mil. EUR</span>
      </header>
      <p className={styles.intro}>
        Odkud pocházejí tržby, kolik stojí zboží a co zbývá na další náklady.
      </p>
      <figure>
        <div className={styles.chartLayout}>
          <div>
            <div className={styles.steps}>
              <span>01 · Zdroje tržeb</span>
              <span>02 · Co zbývá po zboží</span>
            </div>
            <div
              className={styles.scroll}
              tabIndex={0}
              role="region"
              aria-label="Tok tržeb; na malé obrazovce lze posouvat vodorovně"
            >
              <svg
                viewBox="0 0 830 510"
                role="group"
                aria-labelledby="income-flow-title income-flow-desc"
              >
                <defs>
                  <linearGradient id={`${gradientId}-revenue`}>
                    <stop stopColor="var(--flow-blue)" stopOpacity=".3" />
                    <stop offset="1" stopColor="var(--flow-blue)" stopOpacity=".85" />
                  </linearGradient>
                  <linearGradient id={`${gradientId}-gross`}>
                    <stop stopColor="var(--flow-blue)" stopOpacity=".85" />
                    <stop offset="1" stopColor="var(--flow-teal)" stopOpacity=".8" />
                  </linearGradient>
                  <linearGradient id={`${gradientId}-goods`}>
                    <stop stopColor="var(--flow-blue)" stopOpacity=".55" />
                    <stop offset="1" stopColor="var(--flow-rose)" stopOpacity=".8" />
                  </linearGradient>
                </defs>
                <title id="income-flow-title">Rozdělení tržeb Rohlik Group za rok 2025</title>
                <desc id="income-flow-desc">
                  Tři zdroje tvoří tržby {amount(s.revenue)}. Po odečtení zboží za{" "}
                  {amount(s.costOfSales)} zbývá hrubý zisk {amount(s.grossProfit)}. Vedle grafu jsou
                  další náklady a konečný výsledek: ztráta {amount(flow.deficit)}.
                </desc>
                {links.map((link) => {
                  const from = nodes.find((n) => n.id === link.from)!;
                  const to = nodes.find((n) => n.id === link.to)!;
                  const h = link.value * scale;
                  const x1 = from.x + 10,
                    x2 = to.x;
                  const curve = (y1: number, y2: number) =>
                    `C ${x1 + 130} ${y1}, ${x2 - 130} ${y2}, ${x2} ${y2}`;
                  const d = `M ${x1} ${link.sy} ${curve(link.sy, link.ty)} L ${x2} ${link.ty + h} C ${x2 - 130} ${link.ty + h}, ${x1 + 130} ${link.sy + h}, ${x1} ${link.sy + h} Z`;
                  return (
                    <g key={`${link.from}-${link.to}`}>
                      <path
                        d={d}
                        style={{
                          fill: `url(#${gradientId}-${link.to === "goods" ? "goods" : link.to === "gross" ? "gross" : "revenue"})`,
                        }}
                        className={`${styles.ribbon} ${link.to === "goods" ? styles.costRibbon : link.to === "gross" ? styles.grossRibbon : ""} ${selected && selected !== link.from && selected !== link.to ? styles.dimmed : ""}`}
                      />
                      <path
                        d={`M ${x1} ${link.sy + h / 2} ${curve(link.sy + h / 2, link.ty + h / 2)}`}
                        strokeWidth={Math.max(14, h)}
                        className={styles.hitFlow}
                        role="button"
                        tabIndex={0}
                        aria-label={`${from.label} → ${to.label}: ${amount(link.value)}. Otevřít detail ${to.label}`}
                        aria-pressed={selected === link.to}
                        aria-controls="income-flow-detail"
                        onClick={() => choose(link.to)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            choose(link.to);
                          }
                        }}
                      />
                    </g>
                  );
                })}
                {nodes.map((node) => (
                  <g
                    key={node.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${node.label}: ${amount(node.value)}. Otevřít detail`}
                    aria-pressed={selected === node.id}
                    aria-controls="income-flow-detail"
                    onClick={() => choose(node.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        choose(node.id);
                      }
                    }}
                    className={`${styles.chartNode} ${node.id === "goods" ? styles.costNode : node.id === "gross" ? styles.grossNode : ""} ${selected === node.id ? styles.selected : ""}`}
                  >
                    <rect
                      x={node.x}
                      y={node.y}
                      width="10"
                      height={Math.max(1, node.value * scale)}
                      rx="1"
                    />
                    <rect
                      x={node.x}
                      y={node.y - 52}
                      width="210"
                      height="52"
                      fill="transparent"
                      className={styles.nodeHit}
                    />
                    <text x={node.x} y={node.y - 33} className={styles.label}>
                      {node.label}
                    </text>
                    <text x={node.x} y={node.y - 10} className={styles.value}>
                      {amount(node.value)}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>
          <aside className={styles.resultPanel} aria-label="Další náklady a výsledek">
            <h2>03 · Další náklady</h2>
            <p>Na další náklady zbývá</p>
            <button
              type="button"
              className={styles.available}
              onClick={() => choose("available")}
              aria-controls="income-flow-detail"
            >
              {amount(s.grossProfit + flow.otherIncome)}
            </button>
            <button
              type="button"
              className={styles.incomeNote}
              onClick={() => choose("income")}
              aria-controls="income-flow-detail"
            >
              Hrubý zisk {amount(s.grossProfit)} + ostatní výnosy a podíl {amount(flow.otherIncome)}{" "}
              ⓘ
            </button>
            <div className={styles.costList}>
              {["distribution", "admin", "other"].map((id) => {
                const item = items.find((n) => n.id === id)!;
                return (
                  <button
                    type="button"
                    key={id}
                    onClick={() => choose(id)}
                    aria-label={`${item.label}: ${amount(item.value)}. Otevřít detail`}
                    aria-pressed={selected === id}
                    aria-controls="income-flow-detail"
                  >
                    <span>{item.label}</span>
                    <strong>{amount(item.value)}</strong>
                    <span className={styles.costTrack} aria-hidden="true">
                      <i style={{ width: `${(item.value / flow.totalCosts) * 100}%` }} />
                    </span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className={styles.totalCost}
              onClick={() => choose("costs")}
              aria-controls="income-flow-detail"
            >
              <span>Další náklady celkem</span>
              <strong>{amount(flow.totalCosts)}</strong>
            </button>
          </aside>
          <aside
            className={`${styles.resultPanel} ${styles.finalResult}`}
            aria-label="Konečný výsledek po nákladech"
          >
            <h2>04 · Výsledek</h2>
            <div className={styles.resultCalculation}>
              <span>Hrubý zisk a ostatní výnosy</span>
              <strong>{amount(s.grossProfit + flow.otherIncome)}</strong>
              <span>− další náklady</span>
              <strong>− {amount(flow.totalCosts)}</strong>
            </div>
            <span className={styles.equals} aria-hidden="true">
              =
            </span>
            <button
              type="button"
              className={styles.lossResult}
              onClick={() => choose("loss")}
              aria-pressed={selected === "loss"}
              aria-controls="income-flow-detail"
            >
              <span>Čistá ztráta</span>
              <strong>{amount(s.netLoss)}</strong>
              <small>Po odečtení všech nákladů ↗</small>
            </button>
          </aside>
        </div>
        <div id="income-flow-detail" className={styles.detail} aria-live="polite">
          {active ? (
            <>
              <div>
                <span>VYBRANÁ POLOŽKA</span>
                <strong>
                  {active.label} <em>{amount(active.value)}</em>
                </strong>
              </div>
              <p>{explanations[active.id]}</p>
              <button type="button" onClick={() => setSelected(null)} aria-label="Zavřít detail">
                ×
              </button>
            </>
          ) : (
            <p>
              Klikni na položku v grafu. Zvýrazní se související toky a tady uvidíš její význam.
            </p>
          )}
        </div>
        <figcaption className={styles.caption}>
          <span>
            Šířky pásů odpovídají částkám. Vpravo porovnáváme zbývající výnosy s dalšími náklady;
            spojnice k výsledku vyjadřuje výpočet, nikoli další peněžní tok. Jde o výsledovku,
            nikoli cash flow.
          </span>
          <a href={s.source} target="_blank" rel="noopener noreferrer">
            Výsledovka 2025 ↗
          </a>
          <a href={rohlikRevenueBreakdown2025.source} target="_blank" rel="noopener noreferrer">
            Členění tržeb ↗
          </a>
        </figcaption>
      </figure>
      <details className={styles.details}>
        <summary>Částky a vysvětlení toků</summary>
        <table>
          <caption>
            Auditovaná výsledovka Rohlik Group, mil. EUR. Náklady jsou uvedeny kladně, čistý
            výsledek se znaménkem.
          </caption>
          <thead>
            <tr>
              <th scope="col">Položka</th>
              <th scope="col">mil. EUR</th>
            </tr>
          </thead>
          <tbody>
            {(
              [
                ["Tržby", s.revenue],
                ["Prodané zboží", s.costOfSales],
                ["Hrubý zisk", s.grossProfit],
                ["Ostatní provozní výnosy", s.otherOperatingIncome],
                ["Podíl na výsledku přidružených společností", s.associateProfit],
                ["Prodej a distribuce", s.sellingAndDistribution],
                ["Správa", s.administrative],
                ["Výjimečné položky", -s.exceptionalItems],
                ["Čisté finanční náklady", -s.netFinance],
                ["Daňový náklad", -s.incomeTax],
                ["Čistý výsledek — ztráta", s.netLoss],
              ] as const
            ).map(([label, value]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>
                  {new Intl.NumberFormat("cs-CZ", {
                    minimumFractionDigits: 3,
                    maximumFractionDigits: 3,
                  }).format(value)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          „Ostatní výnosy a podíl“ zahrnuje provozní výnosy a podíl na výsledku přidružených
          společností. „Finance, daň a další“ spojuje výjimečné položky, čisté finanční náklady a
          daň. Ztráta není zdrojem financování. Detail vychází z ověřené výsledovky 2025; novější
          souhrn tržeb 2026 je uveden samostatně níže.
        </p>
      </details>
    </section>
  );
}
