"use client";

import { useId, useState } from "react";
import { ChartSurface } from "@/components/charts/ChartSurface";
import { rohlikValuationHistory } from "@/lib/finance/rohlik-research";
import styles from "./page.module.css";

const observations = rohlikValuationHistory;
const monthIndex = (date: string) => {
  const [year, month] = date.split("-").map(Number);
  return year * 12 + month;
};
const firstMonth = monthIndex(observations[0].date);
const monthSpan = monthIndex(observations[observations.length - 1].date) - firstMonth;
const xs = observations.map(
  (point) => 72 + ((monthIndex(point.date) - firstMonth) / monthSpan) * 843,
);
const y = (value: number) => 214 - (value - 1.5) * 208;
const formatted = (value: number) =>
  new Intl.NumberFormat("cs-CZ", { minimumFractionDigits: 2, maximumFractionDigits: 3 }).format(
    value,
  );

export default function ValuationHistory() {
  const [selected, setSelected] = useState(observations.length - 1);
  const id = useId().replaceAll(":", "");
  const active = observations[selected];

  return (
    <figure className={styles.valuationChart}>
      <div className={styles.valuationChartHead}>
        <div>
          <span>VÝVOJ OCENĚNÍ</span>
          <h3>Od investičního kola k odhadu fondu</h3>
        </div>
        <span>mld. EUR · čtyři doložené body</span>
      </div>
      <div className={styles.valuationPlotScroll}>
        <svg
          viewBox="0 0 1000 260"
          className={styles.valuationPlot}
          role="graphics-document"
          aria-label="Vývoj ocenění Rohlíku: červen 2024 investiční kolo 1,65 miliardy eur, prosinec 2024 externí odhad 1,92, prosinec 2025 externí odhad 2,08 a červen 2026 externí odhad 2,058 miliardy eur. Body jsou různých typů, nejde o burzovní kurz."
        >
          <title>Vývoj indikativního ocenění Rohlik Group</title>
          <desc>
            Čtyři jednotlivá ocenění mezi červnem 2024 a červnem 2026. Úvodní bod vychází z
            investičního kola, ostatní ze znaleckých odhadů.
          </desc>
          <ChartSurface id={id} width={1000} height={260} />
          {[1.6, 1.8, 2.0, 2.2].map((tick) => (
            <g key={tick} aria-hidden="true">
              <line x1="64" x2="930" y1={y(tick)} y2={y(tick)} stroke="var(--chart-grid)" />
              <text
                x="956"
                y={y(tick) + 4}
                fill="var(--color-text-muted)"
                fontSize="16"
                textAnchor="end"
              >
                {formatted(tick)}
              </text>
            </g>
          ))}
          <line
            x1={xs[selected]}
            x2={xs[selected]}
            y1="20"
            y2="214"
            stroke="var(--color-data-accent)"
            strokeDasharray="4 5"
            opacity=".55"
            aria-hidden="true"
          />
          <path
            d={`M${xs[0]},${y(observations[0].billionEur)} L${xs[1]},${y(observations[1].billionEur)}`}
            fill="none"
            stroke="var(--color-data-accent)"
            strokeWidth="2.3"
            strokeDasharray="6 5"
            aria-hidden="true"
          />
          <path
            d={`M${xs[1]},${y(observations[1].billionEur)} L${xs[2]},${y(observations[2].billionEur)} L${xs[3]},${y(observations[3].billionEur)}`}
            fill="none"
            stroke="var(--color-data-accent)"
            strokeWidth="2.3"
            strokeLinejoin="round"
            strokeDasharray="6 5"
            aria-hidden="true"
          />
          {observations.map((point, index) => (
            <g
              key={point.date}
              role="button"
              tabIndex={0}
              aria-label={`${point.label}, ${point.basis}, ${formatted(point.billionEur)} miliardy eur. Zobrazit detail.`}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setSelected(index);
                }
              }}
              className={styles.valuationPoint}
            >
              <circle cx={xs[index]} cy={y(point.billionEur)} r="16" fill="transparent" />
              {index === 0 ? (
                <rect
                  x={xs[index] - 6}
                  y={y(point.billionEur) - 6}
                  width="12"
                  height="12"
                  rx="2"
                  fill="var(--color-data-accent)"
                  stroke="var(--color-bg-surface)"
                  strokeWidth="2"
                />
              ) : (
                <circle
                  cx={xs[index]}
                  cy={y(point.billionEur)}
                  r={selected === index ? 6 : 4}
                  fill="var(--color-bg-surface)"
                  stroke="var(--color-data-accent)"
                  strokeWidth="2.5"
                />
              )}
              <text
                x={xs[index]}
                y="241"
                textAnchor="middle"
                fill="var(--color-text-secondary)"
                fontSize="18"
              >
                {point.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <figcaption className={styles.valuationChartDetail} aria-live="polite">
        <span>
          {active.label} · {active.basis}
        </span>
        <strong>{formatted(active.billionEur)} mld. EUR</strong>
        <a href={active.source} target="_blank" rel="noopener noreferrer">
          Doklad ocenění ↗
        </a>
      </figcaption>
      <details className={styles.compactDetails}>
        <summary>Všechna ocenění a jejich zdroje</summary>
        <div className={styles.valuationEvents}>
          {observations.map((point, index) => (
            <div key={point.date}>
              <button
                type="button"
                aria-pressed={selected === index}
                onClick={() => setSelected(index)}
              >
                <span>
                  {point.label} · {point.basis}
                </span>
                <strong>{formatted(point.billionEur)} mld. EUR</strong>
              </button>
              <a
                href={point.source}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Zdroj ocenění ${point.label}`}
              >
                Zdroj ↗
              </a>
            </div>
          ))}
        </div>
      </details>
      <p className={styles.valuationChartNote}>
        Čtverec označuje investiční kolo, kruhy externí odhady. Vzdálenost bodů odpovídá času;
        spojnice jen naznačuje směr mezi zveřejněnými údaji, nikoli známou tržní cenu mezi nimi.
      </p>
    </figure>
  );
}
