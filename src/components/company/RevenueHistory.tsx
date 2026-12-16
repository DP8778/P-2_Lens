"use client";
import { useId, useState } from "react";
import styles from "./Research.module.css";
export type RevenuePoint = {
  year: number;
  total: number;
  evidence: string;
  regions?: ReadonlyArray<{ label: string; amount: number }>;
};
const n = (value: number) =>
  value.toLocaleString("cs-CZ", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
export const regionPalette = [
  "var(--research-region-1, #286b69)",
  "var(--research-region-2, #649ca0)",
  "var(--research-region-3, #8ab5bd)",
  "var(--research-region-4, #bd8a58)",
  "var(--research-region-5, #a9b5b2)",
];
const colorForRegion = (label: string, index: number) => {
  const known: Record<string, number> = {
    Česko: 0,
    Německo: 1,
    Maďarsko: 2,
    Rakousko: 3,
    Ostatní: 4,
  };
  return regionPalette[known[label] ?? index % regionPalette.length];
};
export default function RevenueHistory({
  title,
  currency,
  period,
  points,
  defaultYear,
  note,
  sources,
  compactExplorer = false,
}: {
  compactExplorer?: boolean;
  title: string;
  currency: string;
  period: string;
  points: ReadonlyArray<RevenuePoint>;
  defaultYear: number;
  note: string;
  sources: ReadonlyArray<{ href: string; label: string }>;
}) {
  const [scope, setScope] = useState<"all" | "regions">("all");
  const [year, setYear] = useState(defaultYear);
  const selected = points.find((p) => p.year === year) ?? points[points.length - 1];
  const shown = scope === "regions" ? points.filter((p) => p.regions) : points;
  const id = useId();
  const max = Math.ceil(Math.max(...points.map((p) => p.total)) / 500) * 500;
  return (
    <figure
      className={`${styles.figure} ${compactExplorer ? styles.revenueExplorer : ""}`}
      aria-labelledby={`${id}-title`}
    >
      <header className={styles.figureHeader}>
        <h3 id={`${id}-title`}>{title}</h3>
        <span>
          mil. {currency}
          {!compactExplorer && ` · ${period}`}
        </span>
      </header>
      {compactExplorer && (
        <div className={styles.historyToolbar}>
          <div role="group" aria-label="Rozsah historie tržeb">
            <button type="button" aria-pressed={scope === "all"} onClick={() => setScope("all")}>
              Celá historie
            </button>
            <button
              type="button"
              aria-pressed={scope === "regions"}
              onClick={() => {
                setScope("regions");
                if (!selected.regions) setYear(defaultYear);
              }}
            >
              Roky s rozpadem zemí
            </button>
          </div>
        </div>
      )}
      <div
        className={
          compactExplorer
            ? `${styles.revenueWorkspace} ${!selected.regions ? styles.revenueFullWidth : ""}`
            : undefined
        }
      >
        <div className={styles.historyChart}>
          <div className={styles.historyAxis} aria-hidden="true">
            {[max, (max * 2) / 3, max / 3, 0].map((v) => (
              <span key={v}>{Math.round(v).toLocaleString("cs-CZ")}</span>
            ))}
          </div>
          <div
            className={styles.historyBars}
            style={{ gridTemplateColumns: `repeat(${shown.length},minmax(0,1fr))` }}
          >
            {shown.map((point) => (
              <button
                type="button"
                className={styles.historyColumn}
                key={point.year}
                aria-pressed={year === point.year}
                aria-controls={!compactExplorer || point.regions ? `${id}-detail` : undefined}
                aria-label={`${point.year}: ${n(point.total)} milionů ${currency}, ${point.evidence}. ${point.regions ? "Zobrazit rozdělení podle zemí." : "Rozdělení podle zemí není ověřeno."}`}
                onClick={() => setYear(point.year)}
              >
                <span className={styles.columnValue}>{n(point.total)}</span>
                <span
                  className={`${styles.historyBar} ${!point.regions ? styles.unsegmented : ""}`}
                  style={{ height: `calc((100% - 60px) * ${point.total / max})` }}
                >
                  {point.regions?.map((r, i) => (
                    <i
                      key={r.label}
                      style={{
                        height: `${(r.amount / point.total) * 100}%`,
                        background: colorForRegion(r.label, i),
                      }}
                    />
                  ))}
                </span>
                <span className={styles.columnYear}>{point.year}</span>
              </button>
            ))}
          </div>
        </div>
        {(!compactExplorer || selected.regions) && (
          <div className={styles.historyDetail} id={`${id}-detail`} aria-live="polite">
            <div>
              <strong>
                {compactExplorer ? `Tržby podle zemí · ${selected.year}` : selected.year}
              </strong>
              {!compactExplorer && (
                <>
                  <span>{selected.evidence}</span>
                  <b>
                    {n(selected.total)} mil. {currency}
                  </b>
                </>
              )}
            </div>
            {selected.regions ? (
              <dl>
                {selected.regions.map((r, i) => (
                  <div key={r.label}>
                    <dt>
                      <i style={{ background: colorForRegion(r.label, i) }} />
                      {r.label}
                    </dt>
                    <dd>
                      {n(r.amount)} <small>{n((r.amount / selected.total) * 100)} %</small>
                    </dd>
                    {compactExplorer && (
                      <div className={styles.regionTrack} aria-hidden="true">
                        <i
                          style={{
                            width: `${(r.amount / selected.total) * 100}%`,
                            background: colorForRegion(r.label, i),
                          }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </dl>
            ) : (
              <p>
                Pro tento rok je doložena celková výše tržeb. Rozdělení podle zemí není v použitém
                zdroji ověřeno.
              </p>
            )}
          </div>
        )}
      </div>
      <figcaption className={styles.caption}>
        <span>{note}</span>
        <span>
          {sources.map((s) => (
            <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer">
              {s.label}
            </a>
          ))}
        </span>
      </figcaption>
      <details className={styles.dataTable}>
        <summary>Data v tabulce</summary>
        <div>
          <table>
            <caption>Tržby v milionech {currency}</caption>
            <thead>
              <tr>
                <th>Rok</th>
                <th>Celkem</th>
                <th>Rozdělení podle zemí</th>
                <th>Zdroj dat</th>
              </tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.year}>
                  <th scope="row">{p.year}</th>
                  <td>{n(p.total)}</td>
                  <td>
                    {p.regions?.map((r) => `${r.label} ${n(r.amount)}`).join(" · ") || "Neověřeno"}
                  </td>
                  <td>{p.evidence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
