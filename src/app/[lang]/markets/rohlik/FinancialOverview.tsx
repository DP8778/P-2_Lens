"use client";
import { useRef, useState } from "react";
import { rohlikAudited } from "@/lib/finance/rohlik-research";
import IncomeFlow, { incomeFlowItems, type Key } from "./IncomeFlowV2";
import IncomeFlowDetail from "./IncomeFlowDetail";
import EarningsFlow from "./EarningsFlow";
import FinancialComparison from "./FinancialComparison";
import graph from "./IncomeFlowV2.module.css";
import styles from "./page.module.css";

export default function FinancialOverview() {
  const [view, setView] = useState<"flow" | "waterfall" | "comparison">("flow");
  const [unit, setUnit] = useState<"millions" | "hundred">("millions");
  const [selected, setSelected] = useState<Key | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const item = selected ? incomeFlowItems[selected] : null;
  const closeDetail = () => {
    (
      sectionRef.current?.querySelector<HTMLElement>(`[data-metric-id="${selected}"]`) ??
      sectionRef.current?.querySelector<HTMLElement>(
        '[aria-controls="financial-view"][aria-pressed="true"]',
      )
    )?.focus();
    setSelected(null);
  };
  const selectFromDetail = (key: Key) => {
    setSelected(key);
    requestAnimationFrame(() =>
      detailRef.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true }),
    );
  };
  const [previous, current] = rohlikAudited;
  const percent = (value: number) =>
    `${new Intl.NumberFormat("cs-CZ", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value)} %`;
  return (
    <section
      ref={sectionRef}
      className={`${graph.card} ${styles.overview}`}
      aria-labelledby="income-flow-heading"
    >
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
          <button
            type="button"
            aria-pressed={view === "comparison"}
            aria-controls="financial-view"
            onClick={() => setView("comparison")}
          >
            Výnosy a náklady
          </button>
        </div>
        <p>
          {view === "flow"
            ? "Sleduj zdroje tržeb a jejich rozdělení."
            : view === "waterfall"
              ? "Sleduj, jak jednotlivé náklady mění výsledek."
              : "Porovnej výnosy s náklady na společné ose."}
        </p>
      </div>
      {view === "comparison" && (
        <div className={styles.unitToolbar} role="group" aria-label="Jednotka srovnání">
          <button
            type="button"
            aria-pressed={unit === "millions"}
            onClick={() => setUnit("millions")}
          >
            mil. EUR
          </button>
          <button
            type="button"
            aria-pressed={unit === "hundred"}
            onClick={() => setUnit("hundred")}
          >
            Na 100 € tržeb
          </button>
        </div>
      )}
      {item && (
        <div className={styles.selectedPreview} role="status">
          <span>VYBRANÁ POLOŽKA · FY2025</span>
          <strong>{item.name}</strong>
          <p>{item.note}</p>
          <a href="#overview-detail">Přejít na podrobnosti ↓</a>
          <button type="button" aria-label="Zrušit výběr" onClick={closeDetail}>
            ×
          </button>
        </div>
      )}
      <div id="financial-view" className={styles.financialView}>
        {view === "flow" ? (
          <IncomeFlow embedded selected={selected} onSelect={setSelected} />
        ) : view === "waterfall" ? (
          <EarningsFlow embedded selected={selected} onSelect={setSelected} />
        ) : (
          <FinancialComparison selected={selected} onSelect={setSelected} unit={unit} />
        )}
      </div>
      <div ref={detailRef} id="overview-detail" className={styles.overviewDetail}>
        {item && selected && (
          <IncomeFlowDetail
            key={selected}
            selected={selected}
            name={item.name}
            value={item.value}
            note={item.note}
            onSelect={selectFromDetail}
            onClose={closeDetail}
          />
        )}
      </div>
    </section>
  );
}
