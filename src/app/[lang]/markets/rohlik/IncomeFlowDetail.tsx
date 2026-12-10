import { useEffect, useId, useRef, useState } from "react";
import {
  flowMoney,
  flowNumber,
  rohlikFlowDetails,
  type DetailSection,
  type FlowDetailKey,
} from "@/lib/finance/rohlik-flow-details";
import styles from "./IncomeFlowDetail.module.css";

function Breakdown({
  section,
  onSelect,
}: {
  section: DetailSection;
  onSelect: (key: FlowDetailKey) => void;
}) {
  const sum = section.rows.reduce((total, row) => total + Math.abs(row.amount), 0);
  return (
    <section className={styles.breakdown}>
      <h3>{section.title}</h3>
      <ul>
        {section.rows.map((row) => {
          const amount =
            Math.abs(row.amount) < 1
              ? `${new Intl.NumberFormat("cs-CZ", { minimumFractionDigits: 3 }).format(row.amount)} mil. EUR`
              : flowMoney(row.amount);
          const contents = (
            <>
              <span className={styles.rowLabel}>
                {row.label}
                {row.target && <span aria-hidden="true"> ↗</span>}
              </span>
              <strong>{amount}</strong>
              {!section.signed && (
                <span className={styles.share}>{flowNumber((row.amount / sum) * 100)} %</span>
              )}
              <span className={styles.track} aria-hidden="true">
                <span
                  className={row.amount < 0 ? styles.negative : ""}
                  style={{ width: `${(Math.abs(row.amount) / sum) * 100}%` }}
                />
              </span>
            </>
          );
          return (
            <li key={row.label} className={styles.row}>
              {row.target ? (
                <button
                  type="button"
                  className={styles.rowContent}
                  onClick={() => onSelect(row.target!)}
                  aria-label={`${row.label}: ${amount}. Rozbalit podrobnosti`}
                >
                  {contents}
                </button>
              ) : (
                <div className={styles.rowContent}>{contents}</div>
              )}
            </li>
          );
        })}
      </ul>
      {section.note && <p className={styles.note}>{section.note}</p>}
    </section>
  );
}

export default function IncomeFlowDetail({
  selected,
  name,
  value,
  note,
  onSelect,
  onClose,
  focusOnOpen = false,
}: {
  selected: FlowDetailKey;
  name: string;
  value: number;
  note: string;
  onSelect: (key: FlowDetailKey) => void;
  onClose: () => void;
  focusOnOpen?: boolean;
}) {
  const [view, setView] = useState<"meaning" | "regions">("meaning");
  const uid = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focusOnOpen) headingRef.current?.focus({ preventScroll: true });
  }, [focusOnOpen]);
  const info = rohlikFlowDetails[selected];
  return (
    <section
      className={styles.panel}
      aria-labelledby={`${uid}-title`}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose();
        }
      }}
    >
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>DETAIL POLOŽKY · ROHLIK GROUP · 2025</span>
          <h2 ref={headingRef} tabIndex={-1} id={`${uid}-title`}>
            {name}
          </h2>
          <p>{note}</p>
        </div>
        <strong className={styles.total}>{flowMoney(value)}</strong>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Zavřít detail">
          ×
        </button>
      </header>
      {info.metrics && (
        <dl className={styles.metrics}>
          {info.metrics.map((metric) => (
            <div key={metric.label}>
              <dt>{metric.label}</dt>
              <dd>{metric.value}</dd>
              {metric.note && <p>{metric.note}</p>}
            </div>
          ))}
        </dl>
      )}
      {info.regions && (
        <div className={styles.switcher} role="group" aria-label="Zobrazení detailu">
          <button
            type="button"
            aria-pressed={view === "meaning"}
            aria-controls={`${uid}-content`}
            onClick={() => setView("meaning")}
          >
            Co zahrnuje
          </button>
          <button
            type="button"
            aria-pressed={view === "regions"}
            aria-controls={`${uid}-content`}
            onClick={() => setView("regions")}
          >
            Podle zemí
          </button>
        </div>
      )}
      <div id={`${uid}-content`}>
        {view === "regions" && info.regions ? (
          <Breakdown
            section={{
              title: `${name} podle zemí`,
              rows: info.regions,
              note: "Podíly se vztahují pouze k této kategorii, nikoli ke všem tržbám skupiny.",
            }}
            onSelect={onSelect}
          />
        ) : (
          <>
            <h3 className={styles.question}>{info.title}</h3>
            {info.cards && (
              <div className={styles.cards}>
                {info.cards.map((card) => (
                  <article key={card.title}>
                    <h4>{card.title}</h4>
                    <p>{card.text}</p>
                    {card.status && <small>{card.status}</small>}
                  </article>
                ))}
              </div>
            )}
            {info.sections?.map((section) => (
              <Breakdown key={section.title} section={section} onSelect={onSelect} />
            ))}
            {info.caveat && <p className={styles.caveat}>{info.caveat}</p>}
          </>
        )}
      </div>
      <footer className={styles.sources}>
        <span>Zdroj: výroční zpráva 2025 · částky za celou skupinu</span>
        <div>
          {info.sources.map((source) => (
            <a key={source.label} href={source.url} target="_blank" rel="noopener noreferrer">
              {source.label} ↗
            </a>
          ))}
        </div>
        <small>Podíly a marže jsou vypočtené z výkazu. Zobrazené částky jsou zaokrouhlené.</small>
      </footer>
    </section>
  );
}
