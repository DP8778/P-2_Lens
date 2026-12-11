"use client";
import { useRef, useState, useSyncExternalStore } from "react";
import { rohlikAudited } from "@/lib/finance/rohlik-research";
import IncomeFlow, { incomeFlowItems, type Key } from "./IncomeFlowV2";
import IncomeFlowDetail from "./IncomeFlowDetail";
import EarningsFlow from "./EarningsFlow";
import FinancialComparison from "./FinancialComparison";
import { flowMoney } from "@/lib/finance/rohlik-flow-details";
import graph from "./IncomeFlowV2.module.css";
import styles from "./page.module.css";

const mobileQuery = "(max-width: 700px)";
const subscribeToViewport = (notify: () => void) => {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};
const mobileSnapshot = () => window.matchMedia(mobileQuery).matches;
const serverSnapshot = () => false;

export default function FinancialOverview() {
  const isMobile = useSyncExternalStore(subscribeToViewport, mobileSnapshot, serverSnapshot);
  const [chosenView, setView] = useState<"flow" | "waterfall" | "comparison" | null>(null);
  const view = chosenView ?? (isMobile ? "comparison" : "flow");
  const [unit, setUnit] = useState<"millions" | "hundred">("millions");
  const [selected, setSelected] = useState<Key | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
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
    setDetailOpen(false);
  };
  const selectFromDetail = (key: Key) => {
    setSelected(key);
    setDetailOpen(true);
    requestAnimationFrame(() =>
      detailRef.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true }),
    );
  };
  const [previous, current] = rohlikAudited;
  const percent = (value: number) =>
    `${new Intl.NumberFormat("cs-CZ", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value)} %`;
  return (
    <section
      id="tok-penez"
      ref={sectionRef}
      className={`${graph.card} ${styles.overview}`}
      aria-labelledby="income-flow-heading"
      onKeyDown={(event) => {
        if (event.key === "Escape" && selected) {
          event.stopPropagation();
          closeDetail();
        }
      }}
    >
      <header className={`${graph.header} ${styles.overviewHeader}`}>
        <div>
          <span className={graph.eyebrow}>ONLINE POTRAVINY · AUDIT IFRS 2025</span>
          <h1 id="income-flow-heading">Rohlik Group</h1>
          <p>
            Skupina online supermarketů. V roce 2025 růst tržeb nestačil na pokrytí všech nákladů.
          </p>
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
      <div className={styles.chartChooser}>
        <div className={styles.chooserIntro}>
          <span>VÝSLEDOVKA / 2025</span>
          <h2>Jeden výsledek, tři pohledy.</h2>
          <p>Vyber si, co chceš zjistit. Položku můžeš prozkoumat v každém zobrazení.</p>
        </div>
        <div className={styles.chooserOptions} role="group" aria-label="Zobrazení výsledovky">
          {(
            [
              ["flow", "01", "Tok tržeb", "Odkud tržby přicházejí a kam se rozdělují"],
              ["waterfall", "02", "Od tržeb k výsledku", "Jak jednotlivé náklady mění výsledek"],
              ["comparison", "03", "Výnosy a náklady", "Jak velký je rozdíl mezi výnosy a náklady"],
            ] as const
          ).map(([id, number, title, description]) => (
            <button
              key={id}
              type="button"
              aria-label={title}
              aria-pressed={view === id}
              aria-controls="financial-view"
              onClick={() => setView(id)}
            >
              <span>
                {number} <span aria-hidden="true">↗</span>
              </span>
              <strong>{title}</strong>
              <small>{description}</small>
            </button>
          ))}
        </div>
      </div>
      {view !== "flow" && (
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
      <div id="financial-view" className={styles.financialView}>
        {view === "flow" ? (
          <IncomeFlow embedded selected={selected} onSelect={setSelected} />
        ) : view === "waterfall" ? (
          <EarningsFlow embedded unit={unit} selected={selected} onSelect={setSelected} />
        ) : (
          <FinancialComparison selected={selected} onSelect={setSelected} unit={unit} />
        )}
      </div>
      {item && selected ? (
        <div className={styles.selectionSummary} role="region" aria-label="Vybraná položka">
          <div>
            <span>VYBRANÁ POLOŽKA · FY2025</span>
            <h2>{item.name}</h2>
            <p>{item.note}</p>
          </div>
          <div className={styles.selectionActions}>
            <strong>{flowMoney(item.value)}</strong>
            <button
              type="button"
              aria-expanded={detailOpen}
              aria-controls="overview-detail"
              onClick={() => setDetailOpen(!detailOpen)}
            >
              {detailOpen ? "Skrýt podrobnosti ↑" : "Zobrazit podrobnosti ↓"}
            </button>
            <button type="button" onClick={closeDetail} aria-label="Zrušit výběr">
              ×
            </button>
          </div>
        </div>
      ) : (
        <p className={styles.selectionHint}>
          ↗ Vyber položku v grafu a zjisti, co se za číslem skrývá.
        </p>
      )}
      <div ref={detailRef} id="overview-detail" className={styles.overviewDetail}>
        {item && selected && detailOpen && (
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
