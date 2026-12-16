"use client";
import { useRef, useState } from "react";
import { rohlikBalanceSheets, rohlikSources } from "@/lib/finance/rohlik-research";
import styles from "./page.module.css";
import surface from "@/components/company/ResearchSurface.module.css";
const n = (v: number) =>
  v.toLocaleString("cs-CZ", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
type Item = { label: string; value: number; color: string };
const definitions: Record<string, string> = {
  "Dlouhodobá aktiva":
    "Majetek využívaný déle než jeden rok. Účetní hodnota aktiv není částka, kterou má firma na účtu ani její tržní ocenění.",
  Zásoby:
    "Zboží a další zásoby k rozvahovému dni. Jde o majetek, který se teprve promění v tržby; ne o roční náklady na prodané zboží.",
  Pohledávky:
    "Částky, které skupině dluží jiné subjekty. Dokud nejsou zaplacené, nejde o disponibilní hotovost.",
  "Ostatní krátkodobá finanční aktiva":
    "Finanční aktiva vykázaná odděleně od hotovosti. Do zde uvedeného odečtu hotovosti při výpočtu čistého dluhu je nezahrnujeme.",
  Hotovost:
    "Peníze a peněžní ekvivalenty k rozvahovému dni. Odečítají se od půjček a leasingů při výpočtu čistého finančního dluhu; nejsou ziskem.",
  Půjčky:
    "Úročené půjčky jsou jednou složkou finančního dluhu. Spolu s leasingy tvoří hrubý finanční dluh, nikoli všechny závazky.",
  Leasingy:
    "Závazky spojené s užíváním pronajatého majetku. Jsou součástí finančního dluhu, ale mají jiný charakter než půjčky.",
  "Obchodní a ostatní závazky":
    "Dluhy vůči dodavatelům a další účetní závazky. Patří do všech závazků, nikoli do zde uvedených půjček a leasingů.",
  "Rezervy, daně a smluvní závazky":
    "Další účetní povinnosti skupiny. Zahrnují i odhady budoucího plnění; nejde o samostatnou úročenou půjčku.",
  "Vlastní kapitál":
    "Rozdíl mezi aktivy a závazky. Jde o účetní vlastní kapitál, nikoli tržní ocenění nebo další dluh.",
};
function BalanceSide({
  title,
  total,
  items,
  selected,
  onSelect,
}: {
  title: string;
  total: number;
  items: Item[];
  selected: string | null;
  onSelect: (label: string) => void;
}) {
  return (
    <div className={styles.balanceSide}>
      <h4>
        {title}
        <strong>{n(total)} mil. EUR</strong>
      </h4>
      <div className={styles.balanceStack} aria-hidden="true">
        {items.map((item) => (
          <i
            key={item.label}
            style={{ width: `${(item.value / total) * 100}%`, background: item.color }}
          />
        ))}
      </div>
      <dl>
        {items.map((item) => (
          <div key={item.label}>
            <dt>
              <i style={{ background: item.color }} />
              <button
                type="button"
                aria-pressed={selected === item.label}
                aria-controls="balance-item-detail"
                onClick={() => onSelect(item.label)}
              >
                {item.label}
                <span aria-hidden="true"> ↗</span>
              </button>
            </dt>
            <dd>{n(item.value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
export default function BalanceSheet() {
  const containerRef = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [year, setYear] = useState<2024 | 2025>(2025);
  const b = rohlikBalanceSheets.find((item) => item.year === year)!;
  const debt = b.loans + b.leases;
  return (
    <figure
      ref={containerRef}
      className={`${styles.figure} ${styles.balanceFigure}`}
      aria-labelledby="balance-title"
      onKeyDown={(event) => {
        if (event.key === "Escape" && selected) {
          containerRef.current
            ?.querySelector<HTMLButtonElement>(
              '[aria-controls="balance-item-detail"][aria-pressed="true"]',
            )
            ?.focus();
          setSelected(null);
        }
      }}
    >
      <div className={styles.figureTop}>
        <div>
          <span className={styles.overline}>ROZVAHA / AUDIT IFRS</span>
          <h3 id="balance-title">Aktiva a jejich financování</h3>
        </div>
        <div className={styles.switcher} role="group" aria-label="Rok rozvahy">
          {([2024, 2025] as const).map((y) => (
            <button
              key={y}
              type="button"
              aria-pressed={year === y}
              aria-controls="balance-content"
              onClick={() => setYear(y)}
            >
              {y}
            </button>
          ))}
        </div>
      </div>
      <p className={styles.balanceDate}>
        K 30. 4. {year} · mil. EUR{year === 2024 ? " · opravené srovnání" : ""}
      </p>
      <div id="balance-content" aria-live="polite">
        <div className={`${styles.balanceMetrics} ${surface.dark}`}>
          <div>
            <span>Závazky celkem</span>
            <strong>{n(b.liabilities)}</strong>
            <small>Všechny účetní závazky</small>
          </div>
          <div>
            <span>Z toho finanční dluh</span>
            <strong>{n(debt)}</strong>
            <small>Půjčky + leasingy</small>
          </div>
          <div>
            <span>Čistý finanční dluh</span>
            <strong>{n(debt - b.cash)}</strong>
            <small>Finanční dluh − hotovost {n(b.cash)}</small>
          </div>
        </div>
        <div className={styles.balanceColumns}>
          <BalanceSide
            selected={selected}
            onSelect={setSelected}
            title="Aktiva"
            total={b.assets}
            items={[
              {
                label: "Dlouhodobá aktiva",
                value: b.nonCurrentAssets,
                color: "var(--research-asset-1)",
              },
              { label: "Zásoby", value: b.inventory, color: "var(--research-asset-2)" },
              { label: "Pohledávky", value: b.receivables, color: "var(--research-asset-3)" },
              {
                label: "Ostatní krátkodobá finanční aktiva",
                value: b.currentFinancialAssets,
                color: "var(--research-asset-4)",
              },
              { label: "Hotovost", value: b.cash, color: "var(--research-asset-5)" },
            ]}
          />
          <BalanceSide
            selected={selected}
            onSelect={setSelected}
            title="Závazky a vlastní kapitál"
            total={b.liabilities + b.equity}
            items={[
              { label: "Půjčky", value: b.loans, color: "var(--research-debt-1)" },
              { label: "Leasingy", value: b.leases, color: "var(--research-debt-2)" },
              {
                label: "Obchodní a ostatní závazky",
                value: b.payables,
                color: "var(--research-neutral-3)",
              },
              {
                label: "Rezervy, daně a smluvní závazky",
                value: b.otherLiabilities,
                color: "var(--research-neutral-4)",
              },
              { label: "Vlastní kapitál", value: b.equity, color: "var(--research-asset-2)" },
            ]}
          />
        </div>
      </div>
      <div id="balance-item-detail" aria-live="polite">
        {selected ? (
          <div className={styles.balanceDetail}>
            <div>
              <span className={styles.overline}>VYSVĚTLENÍ POLOŽKY · {year}</span>
              <h4>{selected}</h4>
              <p>{definitions[selected]}</p>
            </div>
            <button
              type="button"
              aria-label="Zavřít vysvětlení rozvahy"
              onClick={() => {
                containerRef.current
                  ?.querySelector<HTMLButtonElement>(
                    '[aria-controls="balance-item-detail"][aria-pressed="true"]',
                  )
                  ?.focus();
                setSelected(null);
              }}
            >
              ×
            </button>
          </div>
        ) : (
          <p className={styles.localNote}>
            Vyber položku v seznamu pro vysvětlení jejího vztahu k dluhu a hotovosti.
          </p>
        )}
      </div>
      <figcaption className={styles.caption}>
        <span>
          Aktiva = závazky + vlastní kapitál. Vlastní kapitál není dluh. Celkové závazky zahrnují i
          dodavatele a daně.
        </span>
        <a
          className={styles.sourceLink}
          href={`${rohlikSources.annual2025}#page=19`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Rozvaha · s. 19 ↗
        </a>
      </figcaption>
    </figure>
  );
}
