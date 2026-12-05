"use client";
import { useState } from "react";
import {
  rohlikMaturities2025 as buckets,
  rohlikFinancingContext as context,
} from "@/lib/finance/rohlik-research";
import styles from "./page.module.css";
const n = (v: number) =>
  v.toLocaleString("cs-CZ", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
export default function DebtMaturity() {
  const [includeTrade, setIncludeTrade] = useState(false);
  const max = Math.max(...buckets.map((b) => b.loans + b.leases + b.payables));
  return (
    <div className={styles.debtDeepDive}>
      <figure className={styles.figure}>
        <div className={styles.figureTop}>
          <div>
            <span className={styles.overline}>SPLATNOSTI / 30. 4. 2025</span>
            <h3>Kdy závazky dospívají?</h3>
          </div>
          <div className={styles.switcher} role="group" aria-label="Rozsah závazků">
            <button
              type="button"
              aria-pressed={!includeTrade}
              onClick={() => setIncludeTrade(false)}
            >
              Půjčky a leasingy
            </button>
            <button type="button" aria-pressed={includeTrade} onClick={() => setIncludeTrade(true)}>
              I obchodní závazky
            </button>
          </div>
        </div>
        <div className={styles.maturityRows}>
          {buckets.map((b) => (
            <div key={b.label} className={styles.maturityRow}>
              <span>{b.label}</span>
              <div className={styles.maturityTrack} aria-hidden="true">
                <i
                  style={{
                    width: `${(b.loans / max) * 100}%`,
                    background: "var(--research-neutral-1)",
                  }}
                />
                <i
                  style={{
                    width: `${(b.leases / max) * 100}%`,
                    background: "var(--research-neutral-2)",
                  }}
                />
                {includeTrade && (
                  <i
                    style={{
                      width: `${(b.payables / max) * 100}%`,
                      background: "var(--research-neutral-3)",
                    }}
                  />
                )}
              </div>
              <strong>{n(b.loans + b.leases + (includeTrade ? b.payables : 0))} mil.</strong>
              <small>
                Půjčky {n(b.loans)} · leasingy {n(b.leases)}
                {includeTrade ? ` · obchodní a ostatní ${n(b.payables)}` : ""}
              </small>
            </div>
          ))}
        </div>
        <figcaption className={styles.caption}>
          <span>
            Částky podle tabulky splatností v auditu, nikoli prognóza plateb včetně budoucích úroků.
            Obchodní a ostatní závazky jsou samostatná kategorie mimo finanční dluh.
          </span>
          <a
            className={styles.sourceLink}
            href={context.maturitySource}
            target="_blank"
            rel="noopener noreferrer"
          >
            Audit · splatnosti ↗
          </a>
        </figcaption>
      </figure>
    </div>
  );
}
