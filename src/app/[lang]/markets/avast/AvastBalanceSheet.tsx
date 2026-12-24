"use client";
import { useState } from "react";
import { avastResearch as research } from "@/lib/finance/avast-research";
import surface from "@/components/company/ResearchSurface.module.css";
import styles from "../rohlik/page.module.css";
const n = (v: number) =>
  v.toLocaleString("cs-CZ", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
function Side({
  title,
  total,
  items,
}: {
  title: string;
  total: number;
  items: { label: string; value: number; color: string }[];
}) {
  return (
    <div className={styles.balanceSide}>
      <h4>
        {title}
        <strong>{n(total)} mil. USD</strong>
      </h4>
      <div className={styles.balanceStack} aria-hidden="true">
        {items.map((i) => (
          <i key={i.label} style={{ width: `${(i.value / total) * 100}%`, background: i.color }} />
        ))}
      </div>
      <dl>
        {items.map((i) => (
          <div key={i.label}>
            <dt>
              <i style={{ background: i.color }} />
              {i.label}
            </dt>
            <dd>{n(i.value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
export default function AvastBalanceSheet() {
  const [year, setYear] = useState(2021);
  const b = research.balance.find((x) => x.year === year)!;
  return (
    <div className={styles.financingCard}>
      <figure className={styles.figure} aria-labelledby="avast-balance-title">
        <div className={styles.figureTop}>
          <h3 id="avast-balance-title">Aktiva a jejich financování</h3>
          <div className={styles.switcher} role="group" aria-label="Rok rozvahy">
            {[2020, 2021].map((y) => (
              <button type="button" key={y} aria-pressed={year === y} onClick={() => setYear(y)}>
                {y}
              </button>
            ))}
          </div>
        </div>
        <p className={styles.balanceDate}>K 31. 12. {year} · mil. USD · audit IFRS</p>
        <div aria-live="polite">
          <div className={`${styles.balanceMetrics} ${surface.dark}`}>
            <div>
              <span>Závazky celkem</span>
              <strong>{n(b.liabilities)}</strong>
              <small>Včetně předplacených služeb</small>
            </div>
            <div>
              <span>Z toho finanční dluh</span>
              <strong>{n(b.financialDebt)}</strong>
              <small>Půjčky + leasingy</small>
            </div>
            <div>
              <span>Čistý finanční dluh</span>
              <strong>{n(b.netDebt)}</strong>
              <small>Po odečtení hotovosti {n(b.cash)}</small>
            </div>
          </div>
          <div className={styles.balanceColumns}>
            <Side
              title="Aktiva"
              total={b.assets}
              items={[
                { label: "Goodwill", value: b.goodwill, color: "var(--research-asset-1)" },
                {
                  label: "Ostatní dlouhodobá aktiva",
                  value: b.otherNonCurrentAssets,
                  color: "var(--research-asset-2)",
                },
                { label: "Pohledávky", value: b.receivables, color: "var(--research-asset-3)" },
                {
                  label: "Ostatní krátkodobá aktiva",
                  value: b.otherCurrentAssets,
                  color: "var(--research-asset-4)",
                },
                { label: "Hotovost", value: b.cash, color: "var(--research-asset-5)" },
              ]}
            />
            <Side
              title="Závazky a vlastní kapitál"
              total={b.assets}
              items={[
                { label: "Půjčky", value: b.loans, color: "var(--research-debt-1)" },
                { label: "Leasingy", value: b.leases, color: "var(--research-debt-2)" },
                {
                  label: "Předplacené služby",
                  value: b.deferredRevenue,
                  color: "var(--research-neutral-3)",
                },
                {
                  label: "Obchodní a ostatní závazky",
                  value: b.tradeOtherPayables,
                  color: "var(--research-neutral-4)",
                },
                {
                  label: "Ostatní závazky",
                  value: b.otherLiabilities,
                  color: "var(--research-neutral-5)",
                },
                { label: "Vlastní kapitál", value: b.equity, color: "var(--research-asset-2)" },
              ]}
            />
          </div>
        </div>
        <figcaption className={styles.caption}>
          <span>
            Předplacené služby jsou závazek dodat službu, nikoliv půjčka. Čistý finanční dluh =
            účetní hodnota půjček + leasingy − hotovost; vlastní výpočet Lens.
          </span>
          <a
            className={styles.sourceLink}
            href={research.sources.fy2021}
            target="_blank"
            rel="noopener noreferrer"
          >
            Rozvaha · s. 4, dluh · pozn. 27
          </a>
        </figcaption>
      </figure>
      <figure className={styles.figure} aria-labelledby="avast-debt-history-title">
        <div className={styles.figureTop}>
          <h3 id="avast-debt-history-title">Vývoj finančního dluhu</h3>
          <span>mil. USD · k 31. prosinci</span>
        </div>
        <div
          className={styles.debtRows}
          role="img"
          aria-label="Finanční dluh klesl z 898,5 na 838,4 milionu USD. Čistý dluh po odečtení hotovosti klesl ze 723,1 na 409,4 milionu USD."
        >
          {research.balance.map((p) => (
            <div key={p.year} className={styles.debtRow}>
              <strong>{p.year}</strong>
              <div className={styles.debtTrack}>
                <div className={styles.loans} style={{ width: `${(p.loans / 900) * 100}%` }} />
                <div className={styles.leases} style={{ width: `${(p.leases / 900) * 100}%` }} />
              </div>
              <b>{n(p.financialDebt)} mil.</b>
              <small>
                čistý {n(p.netDebt)} · hotovost {n(p.cash)}
              </small>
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
        </div>
      </figure>
    </div>
  );
}
