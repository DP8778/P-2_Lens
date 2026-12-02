"use client";

import { useState } from "react";
import { rohlikFlow as flow } from "@/lib/finance/rohlik-flow";
import { rohlikRevenueBreakdown2025 } from "@/lib/finance/rohlik-research";
import styles from "./IncomeFlow.module.css";

const amount = (n: number) => `${new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(n)} mil. EUR`;
const s = flow.statement;
const revenueTypes = rohlikRevenueBreakdown2025.byType;
const nodes = [
  { id: "primary", label: revenueTypes[0].label, value: revenueTypes[0].amount, x: 24, y: 120 },
  { id: "services", label: revenueTypes[1].label, value: revenueTypes[1].amount, x: 24, y: 280 },
  { id: "premium", label: revenueTypes[2].label, value: revenueTypes[2].amount, x: 24, y: 390 },
  { id: "revenue", label: "Tržby celkem", value: s.revenue, x: 355, y: 235 },
  { id: "goods", label: "Prodané zboží", value: s.costOfSales, x: 690, y: 75 },
  { id: "gross", label: "Hrubý zisk", value: s.grossProfit, x: 690, y: 285 },
  { id: "income", label: "Ostatní výnosy a podíl", value: flow.otherIncome, x: 690, y: 398 },
  { id: "loss", label: "Čistá ztráta · rozdíl", value: flow.deficit, x: 690, y: 520 },
  { id: "costs", label: "Další náklady", value: flow.totalCosts, x: 1005, y: 285 },
  { id: "distribution", label: "Prodej a distribuce", value: s.sellingAndDistribution, x: 1320, y: 115 },
  { id: "admin", label: "Správa a administrativa", value: s.administrative, x: 1320, y: 290 },
  { id: "other", label: "Finance, daň a další", value: flow.otherCosts, x: 1320, y: 430 },
];
const links = [
  { from: "primary", to: "revenue", value: revenueTypes[0].amount },
  { from: "services", to: "revenue", value: revenueTypes[1].amount },
  { from: "premium", to: "revenue", value: revenueTypes[2].amount },
  { from: "revenue", to: "goods", value: s.costOfSales },
  { from: "revenue", to: "gross", value: s.grossProfit },
  { from: "gross", to: "costs", value: s.grossProfit },
  { from: "income", to: "costs", value: flow.otherIncome },
  { from: "loss", to: "costs", value: flow.deficit },
  { from: "costs", to: "distribution", value: s.sellingAndDistribution },
  { from: "costs", to: "admin", value: s.administrative },
  { from: "costs", to: "other", value: flow.otherCosts },
];

const explanations: Record<string, string> = {
  primary: "Souhrnná kategorie potravin, doručení a lékárny. Výkaz tyto tři části dále nerozděluje.",
  services: "Ostatní služby vykázané samostatně v členění tržeb skupiny.",
  premium: "Prémiové poplatky vykázané samostatně v členění tržeb skupiny.",
  revenue: "Tržby z prodeje zboží a služeb celé skupiny. Jde o výnosy ve výsledovce, nikoli o přijatou hotovost.",
  goods: "Pořizovací náklady na prodané zboží. Výkaz neuvádí jejich detailní rozpad podle sortimentu.",
  gross: "Tržby po odečtení nákladů na prodané zboží. Z této částky musí skupina pokrýt provoz, správu a další položky.",
  income: "Ostatní provozní výnosy a podíl na výsledku přidružených společností. Jsou to dvě odlišné položky spojené zde pouze pro přehlednost.",
  loss: "Účetní rozdíl mezi výnosy a všemi zachycenými náklady. Přerušovaný tok znázorňuje nepokrytou část; ztráta nepřináší firmě peníze.",
  costs: "Součet prodeje a distribuce, správy, výjimečných položek, čistých finančních nákladů a daně.",
  distribution: "Náklady na doručení a prodej zahrnují například kurýry, zaměstnance, odpisy, provoz vozového parku a obaly. Podrobný rozpis je níže v sekci výsledovky.",
  admin: "Správa zahrnuje například zaměstnance, IT a odborné služby či marketing. Podrobný rozpis je níže v sekci výsledovky.",
  other: "Čistý souhrn výjimečných položek, finančních nákladů po odečtení výnosů a daňového nákladu. Nejde o jedinou kategorii provozních výdajů.",
};

export default function IncomeFlow() {
  const [selected, setSelected] = useState<string | null>(null);
  const active = nodes.find(node => node.id === selected);
  const choose = (id: string) => setSelected(current => current === id ? null : id);
  return <section id="prehled" className={styles.card} aria-labelledby="income-flow-heading">
    <header className={styles.header}><div><span className={styles.eyebrow}>ROHLIK GROUP · AUDIT IFRS 2025</span><h1 id="income-flow-heading">Rohlik: od tržeb k výsledku</h1></div><span>1. 5. 2024 – 30. 4. 2025 · mil. EUR</span></header>
    <p className={styles.hint}>Vyber položku nebo tok v grafu a zobrazí se vysvětlení.</p>
    <p className={styles.intro}>Z tržeb {amount(s.revenue)} tvoří největší část potraviny, doručení a lékárna. Po nákladech na zboží zbývá {amount(s.grossProfit)} hrubého zisku. Ostatní výnosy nestačí rozdíl dorovnat — výsledkem je ztráta {amount(flow.deficit)}.</p>
    <figure>
      <div className={styles.scroll} tabIndex={0} role="region" aria-label="Tok výsledovky; na malé obrazovce lze posouvat vodorovně">
        <svg viewBox="0 0 1530 580" role="group" aria-labelledby="income-flow-title income-flow-desc">
          <title id="income-flow-title">Rozdělení tržeb Rohlik Group za rok 2025</title>
          <desc id="income-flow-desc">Tržby {amount(s.revenue)} se skládají z potravin, doručení a lékárny {amount(revenueTypes[0].amount)}, ostatních služeb {amount(revenueTypes[1].amount)} a prémiových poplatků {amount(revenueTypes[2].amount)}. Náklady na zboží {amount(s.costOfSales)}, hrubý zisk {amount(s.grossProfit)}. Další náklady {amount(flow.totalCosts)} převyšují hrubý zisk a ostatní výnosy o {amount(flow.deficit)}. Přerušovaný tok znázorňuje účetní ztrátu, nikoli příjem peněz. Přesná čísla jsou v rozbalovací tabulce pod grafem.</desc>
          {links.map(link => {
            const from = nodes.find(n => n.id === link.from)!;
            const to = nodes.find(n => n.id === link.to)!;
            return <path key={`${link.from}-${link.to}`} role="button" tabIndex={0} aria-label={`${from.label} → ${to.label}: ${amount(link.value)}. Otevřít detail ${to.label}`} aria-pressed={selected === link.to} aria-controls="income-flow-detail" onClick={() => choose(link.to)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(link.to); } }} className={`${styles.flow} ${link.from === "loss" ? styles.deficit : link.from === "primary" || link.from === "services" || link.from === "premium" ? styles.revenueStream : link.to === "gross" || link.from === "gross" ? styles.grossStream : ""} ${selected && selected !== link.from && selected !== link.to ? styles.dimmed : ""} ${selected === link.from || selected === link.to ? styles.active : ""}`} d={`M ${from.x + 5} ${from.y} C ${from.x + 135} ${from.y}, ${to.x - 135} ${to.y}, ${to.x} ${to.y}`} strokeWidth={Math.max(2, link.value / s.revenue * 42)}>
              <title>{from.label} → {to.label}: {amount(link.value)}</title>
            </path>;
          })}
          {nodes.map(node => <g key={node.id} role="button" tabIndex={0} aria-label={`${node.label}: ${amount(node.value)}. Otevřít detail`} aria-pressed={selected === node.id} aria-controls="income-flow-detail" onClick={() => choose(node.id)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(node.id); } }} className={`${node.id === "loss" ? styles.lossNode : node.id === "primary" || node.id === "services" || node.id === "premium" ? styles.revenueNode : node.id === "gross" ? styles.grossNode : styles.node} ${selected === node.id ? styles.selected : ""}`}>
            <rect x={node.x} y={node.y - 17} width="5" height="34" rx="2.5" />
            <text x={node.x + 13} y={node.y - 25} className={styles.label}>{node.label}</text>
            <text x={node.x + 13} y={node.y + 5} className={styles.value}>{amount(node.value)}</text>
          </g>)}
        </svg>
      </div>
      <div id="income-flow-detail" className={styles.detail} aria-live="polite">{active ? <><div><span>VYBRANÁ POLOŽKA</span><strong>{active.label} <em>{amount(active.value)}</em></strong></div><p>{explanations[active.id]}</p><button type="button" onClick={() => setSelected(null)} aria-label="Zavřít detail">×</button></> : <p>Klikni na položku v grafu. Zvýrazní se související toky a tady uvidíš její význam.</p>}</div>
      <figcaption className={styles.caption}><span>Šířka toku odpovídá částce (nejmenší větve mají minimální viditelnou šířku). Přerušovaná větev doplňuje ztrátu do účetní rovnosti; nejde o cash flow.</span><a href={s.source} target="_blank" rel="noopener noreferrer">Výsledovka 2025 ↗</a><a href={rohlikRevenueBreakdown2025.source} target="_blank" rel="noopener noreferrer">Členění tržeb ↗</a></figcaption>
    </figure>
    <details className={styles.details}><summary>Částky a vysvětlení toků</summary><table>
      <caption>Auditovaná výsledovka Rohlik Group, mil. EUR. Náklady jsou uvedeny kladně, čistý výsledek se znaménkem.</caption>
      <thead><tr><th scope="col">Položka</th><th scope="col">mil. EUR</th></tr></thead>
      <tbody>{([
        ["Tržby", s.revenue], ["Prodané zboží", s.costOfSales], ["Hrubý zisk", s.grossProfit],
        ["Ostatní provozní výnosy", s.otherOperatingIncome], ["Podíl na výsledku přidružených společností", s.associateProfit],
        ["Prodej a distribuce", s.sellingAndDistribution], ["Správa", s.administrative],
        ["Výjimečné položky", -s.exceptionalItems], ["Čisté finanční náklady", -s.netFinance],
        ["Daňový náklad", -s.incomeTax], ["Čistý výsledek — ztráta", s.netLoss],
      ] as const).map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{new Intl.NumberFormat("cs-CZ", { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(value)}</td></tr>)}</tbody>
    </table><p>„Ostatní výnosy a podíl“ zahrnuje provozní výnosy a podíl na výsledku přidružených společností. „Finance, daň a další“ spojuje výjimečné položky, čisté finanční náklady a daň. Ztráta není zdrojem financování. Detail vychází z ověřené výsledovky 2025; novější souhrn tržeb 2026 je uveden samostatně níže.</p></details>
  </section>;
}
