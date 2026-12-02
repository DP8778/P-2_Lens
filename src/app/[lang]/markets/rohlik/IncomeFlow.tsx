import { rohlikFlow as flow } from "@/lib/finance/rohlik-flow";
import styles from "./IncomeFlow.module.css";

const amount = (n: number) => `${new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(n)} mil. EUR`;
const s = flow.statement;
const nodes = [
  { id: "revenue", label: "Tržby", value: s.revenue, x: 20, y: 180 },
  { id: "goods", label: "Prodané zboží", value: s.costOfSales, x: 290, y: 65 },
  { id: "gross", label: "Hrubý zisk", value: s.grossProfit, x: 290, y: 200 },
  { id: "income", label: "Ostatní výnosy a podíl", value: flow.otherIncome, x: 290, y: 290 },
  { id: "loss", label: "Ztráta · nepokrytý rozdíl", value: flow.deficit, x: 290, y: 380 },
  { id: "costs", label: "Další náklady", value: flow.totalCosts, x: 580, y: 200 },
  { id: "distribution", label: "Prodej a distribuce", value: s.sellingAndDistribution, x: 870, y: 85 },
  { id: "admin", label: "Správa a administrativa", value: s.administrative, x: 870, y: 200 },
  { id: "other", label: "Finance, daň a další", value: flow.otherCosts, x: 870, y: 315 },
];
const links = [
  { from: "revenue", to: "goods", value: s.costOfSales },
  { from: "revenue", to: "gross", value: s.grossProfit },
  { from: "gross", to: "costs", value: s.grossProfit },
  { from: "income", to: "costs", value: flow.otherIncome },
  { from: "loss", to: "costs", value: flow.deficit },
  { from: "costs", to: "distribution", value: s.sellingAndDistribution },
  { from: "costs", to: "admin", value: s.administrative },
  { from: "costs", to: "other", value: flow.otherCosts },
];

export default function IncomeFlow() {
  return <section className={styles.card} aria-labelledby="income-flow-heading">
    <header className={styles.header}><div><span className={styles.eyebrow}>ROHLIK GROUP · AUDIT IFRS 2025</span><h2 id="income-flow-heading">Kam směřují tržby?</h2></div><span>1. 5. 2024 – 30. 4. 2025 · mil. EUR</span></header>
    <p className={styles.intro}>Po nákladech na zboží zbývá {amount(s.grossProfit)} hrubého zisku. Ostatní výnosy nestačí rozdíl dorovnat — výsledkem je ztráta {amount(flow.deficit)}.</p>
    <figure>
      <div className={styles.scroll} tabIndex={0} role="region" aria-label="Tok výsledovky; na malé obrazovce lze posouvat vodorovně">
        <svg viewBox="0 0 1110 440" role="img" aria-labelledby="income-flow-title income-flow-desc">
          <title id="income-flow-title">Rozdělení tržeb Rohlik Group za rok 2025</title>
          <desc id="income-flow-desc">Tržby {amount(s.revenue)}, náklady na zboží {amount(s.costOfSales)}, hrubý zisk {amount(s.grossProfit)}. Další náklady {amount(flow.totalCosts)} převyšují hrubý zisk a ostatní výnosy o {amount(flow.deficit)}. Přerušovaný tok znázorňuje účetní ztrátu, nikoli příjem peněz. Přesná čísla jsou v rozbalovací tabulce pod grafem.</desc>
          {links.map(link => {
            const from = nodes.find(n => n.id === link.from)!;
            const to = nodes.find(n => n.id === link.to)!;
            return <path key={`${link.from}-${link.to}`} className={`${styles.flow} ${link.from === "loss" ? styles.deficit : ""}`} d={`M ${from.x + 5} ${from.y} C ${from.x + 135} ${from.y}, ${to.x - 135} ${to.y}, ${to.x} ${to.y}`} strokeWidth={link.value / s.revenue * 38}>
              <title>{from.label} → {to.label}: {amount(link.value)}</title>
            </path>;
          })}
          {nodes.map(node => <g key={node.id} className={node.id === "loss" ? styles.lossNode : styles.node}>
            <rect x={node.x} y={node.y - 17} width="5" height="34" rx="2.5" />
            <text x={node.x + 13} y={node.y - 25} className={styles.label}>{node.label}</text>
            <text x={node.x + 13} y={node.y + 5} className={styles.value}>{amount(node.value)}</text>
          </g>)}
        </svg>
      </div>
      <figcaption className={styles.caption}><span>Šířka toku odpovídá částce. Přerušovaná větev doplňuje ztrátu do účetní rovnosti; nejde o cash flow.</span><a href={s.source} target="_blank" rel="noopener noreferrer">Výsledovka 2025 ↗</a></figcaption>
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
