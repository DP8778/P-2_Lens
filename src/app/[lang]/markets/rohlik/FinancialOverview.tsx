"use client";
import { useState } from "react";
import { rohlikAudited } from "@/lib/finance/rohlik-research";
import IncomeFlow from "./IncomeFlowV2";
import EarningsFlow from "./EarningsFlow";
import graph from "./IncomeFlowV2.module.css";
import styles from "./page.module.css";

export default function FinancialOverview() {
  const [view, setView] = useState<"flow" | "waterfall">("flow");
  const [previous, current] = rohlikAudited;
  const percent = (value: number) =>
    `${new Intl.NumberFormat("cs-CZ", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value)} %`;
  return (
    <section className={`${graph.card} ${styles.overview}`} aria-labelledby="income-flow-heading">
      <header className={`${graph.header} ${styles.overviewHeader}`}>
        <div>
          <span className={graph.eyebrow}>ONLINE POTRAVINY · AUDIT IFRS 2025</span>
          <h1 id="income-flow-heading">Rohlik Group</h1>
          <p>Tržby, náklady a výsledek hospodaření.</p>
        </div>
        <div className={styles.overviewFacts} aria-label="Hospodaření za účetní rok 2025 v kostce">
          <div className={styles.overviewFactsTop}>
            <span>FY2025 · AUDITOVANÁ DATA</span>
            <span>1. 5. 2024 – 30. 4. 2025 · mil. EUR</span>
          </div>
          <dl className={styles.overviewFactGrid}>
            <div className={styles.overviewFactGrowth}>
              <dt>Růst tržeb</dt>
              <dd>+{percent((current.revenue / previous.revenue - 1) * 100)}</dd>
              <small>proti roku 2024</small>
            </div>
            <div className={styles.overviewFactMargin}>
              <dt>Hrubá marže</dt>
              <dd>{percent((current.grossProfit / current.revenue) * 100)}</dd>
              <small>po nákladech na zboží</small>
            </div>
            <div className={styles.overviewFactLoss}>
              <dt>Čistá marže</dt>
              <dd>{percent((current.netLoss / current.revenue) * 100)}</dd>
              <small>po všech nákladech</small>
            </div>
          </dl>
        </div>
      </header>
      <div className={styles.viewToolbar}>
        <div className={styles.switcher} role="group" aria-label="Zobrazení výsledovky">
          <button
            type="button"
            aria-pressed={view === "flow"}
            aria-controls="financial-view"
            onClick={() => setView("flow")}
          >
            Tok tržeb
          </button>
          <button
            type="button"
            aria-pressed={view === "waterfall"}
            aria-controls="financial-view"
            onClick={() => setView("waterfall")}
          >
            Waterfall
          </button>
        </div>
        <p>
          {view === "flow"
            ? "Sleduj zdroje tržeb a jejich rozdělení."
            : "Sleduj, jak jednotlivé náklady mění výsledek."}
        </p>
      </div>
      <div id="financial-view" className={styles.financialView}>
        {view === "flow" ? <IncomeFlow embedded /> : <EarningsFlow embedded />}
      </div>
    </section>
  );
}
