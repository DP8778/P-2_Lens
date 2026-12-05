"use client";
import { useState } from "react";
import { rohlikBalanceSheets, rohlikSources } from "@/lib/finance/rohlik-research";
import styles from "./page.module.css";
const n = (v: number) =>
  v.toLocaleString("cs-CZ", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
type Item = { label: string; value: number; color: string };
function BalanceSide({ title, total, items }: { title: string; total: number; items: Item[] }) {
  return (
    <div className={styles.balanceSide}>
      <h4>
        {title}
        <strong>{n(total)} mil. EUR</strong>
      </h4>
      <div className={styles.balanceStack} aria-hidden="true">
        {items.map((item) => (
          <i
            key={item.label}
            style={{ width: `${(item.value / total) * 100}%`, background: item.color }}
          />
        ))}
      </div>
      <dl>
        {items.map((item) => (
          <div key={item.label}>
            <dt>
              <i style={{ background: item.color }} />
              {item.label}
            </dt>
            <dd>{n(item.value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
export default function BalanceSheet() {
  const [year, setYear] = useState<2024 | 2025>(2025);
  const b = rohlikBalanceSheets.find((item) => item.year === year)!;
  const debt = b.loans + b.leases;
  return (
    <figure className={`${styles.figure} ${styles.balanceFigure}`} aria-labelledby="balance-title">
      <div className={styles.figureTop}>
        <div>
          <span className={styles.overline}>ROZVAHA / AUDIT IFRS</span>
          <h3 id="balance-title">Aktiva a jejich financování</h3>
        </div>
        <div className={styles.switcher} role="group" aria-label="Rok rozvahy">
          {([2024, 2025] as const).map((y) => (
            <button
              key={y}
              type="button"
              aria-pressed={year === y}
              aria-controls="balance-content"
              onClick={() => setYear(y)}
            >
              {y}
            </button>
          ))}
        </div>
      </div>
      <p className={styles.balanceDate}>
        K 30. 4. {year} · mil. EUR{year === 2024 ? " · opravené srovnání" : ""}
      </p>
      <div id="balance-content" aria-live="polite">
        <div className={styles.balanceMetrics}>
          <div>
            <span>Závazky celkem</span>
            <strong>{n(b.liabilities)}</strong>
            <small>Všechny účetní závazky</small>
          </div>
          <div>
            <span>Z toho finanční dluh</span>
            <strong>{n(debt)}</strong>
            <small>Půjčky + leasingy</small>
          </div>
          <div>
            <span>Čistý finanční dluh</span>
            <strong>{n(debt - b.cash)}</strong>
            <small>Finanční dluh − hotovost {n(b.cash)}</small>
          </div>
        </div>
        <div className={styles.balanceColumns}>
          <BalanceSide
            title="Aktiva"
            total={b.assets}
            items={[
              {
                label: "Dlouhodobá aktiva",
                value: b.nonCurrentAssets,
                color: "var(--research-neutral-1)",
              },
              { label: "Zásoby", value: b.inventory, color: "var(--research-neutral-2)" },
              { label: "Pohledávky", value: b.receivables, color: "var(--research-neutral-3)" },
              {
                label: "Ostatní krátkodobá finanční aktiva",
                value: b.currentFinancialAssets,
                color: "var(--research-neutral-4)",
              },
              { label: "Hotovost", value: b.cash, color: "var(--research-neutral-5)" },
            ]}
          />
          <BalanceSide
            title="Závazky a vlastní kapitál"
            total={b.liabilities + b.equity}
            items={[
              { label: "Půjčky", value: b.loans, color: "var(--research-neutral-1)" },
              { label: "Leasingy", value: b.leases, color: "var(--research-neutral-2)" },
              {
                label: "Obchodní a ostatní závazky",
                value: b.payables,
                color: "var(--research-neutral-3)",
              },
              {
                label: "Rezervy, daně a smluvní závazky",
                value: b.otherLiabilities,
                color: "var(--research-neutral-4)",
              },
              { label: "Vlastní kapitál", value: b.equity, color: "var(--research-neutral-5)" },
            ]}
          />
        </div>
      </div>
      <figcaption className={styles.caption}>
        <span>
          Aktiva = závazky + vlastní kapitál. Vlastní kapitál není dluh. Celkové závazky zahrnují i
          dodavatele a daně.
        </span>
        <a
          className={styles.sourceLink}
          href={`${rohlikSources.annual2025}#page=19`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Rozvaha · s. 19 ↗
        </a>
      </figcaption>
    </figure>
  );
}
