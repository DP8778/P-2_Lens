"use client";
import { useState } from "react";
import IncomeFlow from "./IncomeFlowV2";
import EarningsFlow from "./EarningsFlow";
import graph from "./IncomeFlowV2.module.css";
import styles from "./page.module.css";

export default function FinancialOverview() {
  const [view, setView] = useState<"flow" | "waterfall">("flow");
  return (
    <section className={`${graph.card} ${styles.overview}`} aria-labelledby="income-flow-heading">
      <header className={graph.header}>
        <div>
          <span className={graph.eyebrow}>ONLINE POTRAVINY · AUDIT IFRS 2025</span>
          <h1 id="income-flow-heading">Rohlik Group</h1>
          <p>Tržby, náklady a výsledek hospodaření.</p>
        </div>
        <span>
          1. 5. 2024 – 30. 4. 2025
          <br />
          miliony EUR
        </span>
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
