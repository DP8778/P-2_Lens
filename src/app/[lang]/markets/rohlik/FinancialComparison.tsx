"use client";

import { rohlikComparison as comparison } from "@/lib/finance/rohlik-comparison";
import type { Key } from "./IncomeFlowV2";
import styles from "./page.module.css";

const number = (value: number, precision = 1) =>
  new Intl.NumberFormat("cs-CZ", {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  }).format(value);

type Row = {
  key: Key;
  label: string;
  value: number;
  tone: "blue" | "neutral" | "positive" | "negative";
};

export default function FinancialComparison({
  selected,
  onSelect,
  unit,
}: {
  selected: Key | null;
  onSelect: (key: Key | null) => void;
  unit: "millions" | "hundred";
}) {
  const rows: Row[] =
    unit === "millions"
      ? [
          {
            key: "totalIncome",
            label: "Výnosy v tomto modelu",
            value: comparison.income,
            tone: "blue",
          },
          {
            key: "modelCosts",
            label: "Náklady v tomto modelu",
            value: comparison.costs,
            tone: "neutral",
          },
        ]
      : [
          { key: "revenue", label: "Tržby", value: comparison.revenue, tone: "blue" },
          { key: "goods", label: "Prodané zboží", value: -comparison.goods, tone: "neutral" },
          {
            key: "distribution",
            label: "Prodej a distribuce",
            value: -comparison.distribution,
            tone: "neutral",
          },
          { key: "admin", label: "Správa", value: -comparison.admin, tone: "neutral" },
          { key: "other", label: "Další náklady", value: -comparison.otherCosts, tone: "neutral" },
          {
            key: "income",
            label: "Ostatní výnosy a podíl",
            value: comparison.otherIncome,
            tone: "positive",
          },
        ];
  const maximum = unit === "millions" ? comparison.costs * 1.05 : 110;
  const width = (value: number) =>
    `${(Math.abs(unit === "hundred" ? comparison.perHundred(value) : value) / maximum) * 100}%`;
  const displayed = (value: number) => (unit === "hundred" ? comparison.perHundred(value) : value);

  return (
    <figure className={styles.comparison} aria-labelledby="comparison-title">
      <div className={styles.comparisonHeading}>
        <div>
          <span className={styles.overline}>VÝSLEDOVKA · FY2025</span>
          <h3 id="comparison-title">
            {unit === "hundred" ? "Na každých 100 € tržeb" : "Výnosy a náklady"}
          </h3>
        </div>
        <span>{unit === "hundred" ? "EUR na 100 EUR tržeb" : "mil. EUR · k 30. 4. 2025"}</span>
      </div>
      <p className={styles.comparisonIntro}>
        {unit === "hundred"
          ? "Příspěvky k výsledku celé skupiny přepočtené na stejný základ. Nejde o marži jednoho nákupu."
          : "Dvě částky na společné ose. Rozdíl mezi nimi tvoří čistá ztráta, nikoli další náklad."}
      </p>
      <div
        className={`${styles.comparisonRows} ${unit === "hundred" ? styles.comparisonSigned : ""}`}
      >
        {rows.map((row) => (
          <div className={styles.comparisonRow} key={row.key}>
            <button
              type="button"
              data-metric-id={row.key}
              aria-pressed={selected === row.key}
              aria-controls="overview-detail"
              onClick={() => onSelect(selected === row.key ? null : row.key)}
              className={styles.comparisonButton}
            >
              <span className={styles.comparisonLabel}>{row.label}</span>
              {unit === "hundred" ? (
                <span className={styles.comparisonDiverging} aria-hidden="true">
                  <span className={styles.comparisonNegativeHalf}>
                    {row.value < 0 && (
                      <span
                        className={`${styles.comparisonBar} ${styles[`comparison_${row.tone}`]}`}
                        style={{ width: width(row.value) }}
                      />
                    )}
                  </span>
                  <span className={styles.comparisonPositiveHalf}>
                    {row.value >= 0 && (
                      <span
                        className={`${styles.comparisonBar} ${styles[`comparison_${row.tone}`]}`}
                        style={{ width: width(row.value) }}
                      />
                    )}
                  </span>
                </span>
              ) : (
                <span className={styles.comparisonTrack} aria-hidden="true">
                  <span
                    className={`${styles.comparisonBar} ${styles[`comparison_${row.tone}`]}`}
                    style={{ width: width(row.value) }}
                  />
                </span>
              )}
              <strong>
                {row.value > 0 && row.tone === "positive" ? "+" : row.value < 0 ? "−" : ""}
                {number(Math.abs(displayed(row.value)), unit === "hundred" ? 2 : 1)}
              </strong>
            </button>
          </div>
        ))}
      </div>
      <div className={styles.comparisonResult}>
        <span>
          {unit === "hundred" ? "Čistý výsledek na 100 € tržeb" : "Rozdíl · čistý výsledek"}
        </span>
        <button
          type="button"
          data-metric-id="loss"
          aria-pressed={selected === "loss"}
          aria-controls="overview-detail"
          onClick={() => onSelect(selected === "loss" ? null : "loss")}
        >
          −{number(Math.abs(displayed(comparison.net)), unit === "hundred" ? 2 : 1)}{" "}
          {unit === "hundred" ? "€" : "mil. EUR"}
        </button>
      </div>
      <figcaption className={styles.comparisonFoot}>
        Souhrn používá čistý dopad ostatních výnosů, výjimečných položek, financí a daně. Čistý
        výsledek se nepřičítá k nákladům.{" "}
        <a href={comparison.source} target="_blank" rel="noopener noreferrer">
          Auditovaná výsledovka ↗
        </a>
      </figcaption>
      <details className={styles.comparisonTable}>
        <summary>Částky v tabulce</summary>
        <table>
          <caption>
            {unit === "hundred"
              ? "Příspěvky k výsledku na 100 € tržeb"
              : "Srovnání výnosů a nákladů v milionech EUR"}
          </caption>
          <thead>
            <tr>
              <th scope="col">Položka</th>
              <th scope="col">Hodnota</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key}>
                <th scope="row">{row.label}</th>
                <td>{number(displayed(row.value), unit === "hundred" ? 2 : 1)}</td>
              </tr>
            ))}
            <tr>
              <th scope="row">Čistý výsledek</th>
              <td>{number(displayed(comparison.net), unit === "hundred" ? 2 : 1)}</td>
            </tr>
          </tbody>
        </table>
      </details>
    </figure>
  );
}
