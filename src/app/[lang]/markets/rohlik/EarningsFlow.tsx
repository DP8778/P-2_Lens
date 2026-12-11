"use client";
import { useState } from "react";
import { rohlikIncomeStatement2025, rohlikCostDetails2025 } from "@/lib/finance/rohlik-research";
import { rohlikComparison } from "@/lib/finance/rohlik-comparison";
import type { Key } from "./IncomeFlowV2";
import styles from "./page.module.css";
const decimal = (n: number, digits = 1) =>
  new Intl.NumberFormat("cs-CZ", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(n);
const source = (href: string, label: string) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={styles.sourceLink}>
    {label} ↗
  </a>
);

type WaterfallStep = {
  label: string;
  shortLabel: string[];
  kind: "total" | "change" | "subtotal";
  amount: number;
  start: number;
  end: number;
};

export default function EarningsFlow({
  embedded = false,
  selected,
  onSelect,
  unit = "millions",
}: {
  embedded?: boolean;
  unit?: "millions" | "hundred";
  selected?: Key | null;
  onSelect?: (key: Key | null) => void;
}) {
  const [costView, setCostView] = useState<"goods" | "distribution" | "admin">("distribution");
  const statement = rohlikIncomeStatement2025;
  const steps: WaterfallStep[] = [
    {
      label: "Tržby",
      shortLabel: ["Tržby"],
      kind: "total",
      amount: statement.revenue,
      start: 0,
      end: statement.revenue,
    },
    {
      label: "Náklady na zboží",
      shortLabel: ["Prodané", "zboží"],
      kind: "change",
      amount: -statement.costOfSales,
      start: statement.revenue,
      end: statement.grossProfit,
    },
    {
      label: "Hrubý zisk",
      shortLabel: ["Hrubý", "zisk"],
      kind: "subtotal",
      amount: statement.grossProfit,
      start: 0,
      end: statement.grossProfit,
    },
    {
      label: "Prodej a distribuce",
      shortLabel: ["Prodej a", "distribuce"],
      kind: "change",
      amount: -statement.sellingAndDistribution,
      start: statement.grossProfit,
      end: statement.grossProfit - statement.sellingAndDistribution,
    },
    {
      label: "Správa",
      shortLabel: ["Správa"],
      kind: "change",
      amount: -statement.administrative,
      start: statement.grossProfit - statement.sellingAndDistribution,
      end: statement.operatingProfitBeforeExceptional - statement.otherOperatingIncome,
    },
    {
      label: "Ostatní provozní výnosy",
      shortLabel: ["Ostatní", "provozní"],
      kind: "change",
      amount: statement.otherOperatingIncome,
      start: statement.operatingProfitBeforeExceptional - statement.otherOperatingIncome,
      end: statement.operatingProfitBeforeExceptional,
    },
    {
      label: "Výjimečné položky",
      shortLabel: ["Výjimečné", "položky"],
      kind: "change",
      amount: statement.exceptionalItems,
      start: statement.operatingProfitBeforeExceptional,
      end: statement.operatingLoss,
    },
    {
      label: "Provozní výsledek",
      shortLabel: ["Provozní", "výsledek"],
      kind: "subtotal",
      amount: statement.operatingLoss,
      start: 0,
      end: statement.operatingLoss,
    },
    {
      label: "Finance, podíl a daň",
      shortLabel: ["Finance a", "daň"],
      kind: "change",
      amount: statement.netLoss - statement.operatingLoss,
      start: statement.operatingLoss,
      end: statement.netLoss,
    },
    {
      label: "Čistý výsledek",
      shortLabel: ["Čistý", "výsledek"],
      kind: "total",
      amount: statement.netLoss,
      start: 0,
      end: statement.netLoss,
    },
  ];
  const plot = { x: 70, y: 34, width: 995, height: 282, min: -130, max: 1200 };
  const y = (value: number) => plot.y + ((plot.max - value) / (plot.max - plot.min)) * plot.height;
  const step = plot.width / steps.length;
  const barWidth = 48;
  const amount = (value: number) =>
    unit === "hundred" ? rohlikComparison.perHundred(value) : value;
  const unitLabel = unit === "hundred" ? "EUR na 100 EUR tržeb" : "mil. EUR";
  const ticks = [1000, 750, 500, 250, 0, -100];
  return (
    <section
      className={embedded ? styles.embeddedWaterfall : styles.moneyFlow}
      id={embedded ? undefined : "tok-penez"}
      aria-labelledby="money-flow-title"
    >
      <figure className={`${styles.figure} ${styles.waterfallFigure}`}>
        <div className={styles.figureTop}>
          <div>
            <span className={styles.overline}>VÝSLEDOVKA · AUDIT IFRS</span>
            <h3 id="money-flow-title">Od tržeb k čisté ztrátě</h3>
          </div>
          <span>{unitLabel} · FY2025</span>
        </div>
        {unit === "hundred" && (
          <p className={styles.localNote}>
            Přepočet celé skupiny na 100 € tržeb, nikoli marže jednoho nákupu. Detail položky uvádí
            původní částku v mil. EUR.
          </p>
        )}
        <p className={styles.flowIntro}>
          Hrubý zisk zatím nepokrývá distribuci, správu a další náklady. Vyber nákladovou položku v
          grafu nebo pod ním a prohlédni si její složení.
        </p>
        <div
          className={styles.waterfallScroll}
          tabIndex={0}
          role="region"
          aria-label="Waterfall výsledovky; vodorovně posuvný graf"
        >
          <svg
            className={styles.waterfall}
            viewBox="0 0 1100 405"
            role="group"
            aria-labelledby="waterfall-title waterfall-desc"
          >
            <title id="waterfall-title">Waterfall výsledovky Rohlik Group za rok 2025</title>
            <desc id="waterfall-desc">
              Z tržeb 1 114,4 milionu eur po nákladech na zboží zůstává hrubý zisk 389,4 milionu. Po
              nákladech na distribuci, správu, výjimečných položkách a financování vykázala skupina
              čistou ztrátu 92,6 milionu eur.
            </desc>
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={plot.x}
                  x2={plot.x + plot.width}
                  y1={y(tick)}
                  y2={y(tick)}
                  className={tick === 0 ? styles.zeroLine : styles.chartGrid}
                />
                <text x={plot.x - 12} y={y(tick) + 4} textAnchor="end" className={styles.axisLabel}>
                  {tick < 0
                    ? `−${decimal(Math.abs(amount(tick)), unit === "hundred" ? 1 : 0)}`
                    : decimal(amount(tick), unit === "hundred" ? 1 : 0)}
                </text>
              </g>
            ))}
            {steps.map((item, index) => {
              const x = plot.x + step * index + (step - barWidth) / 2;
              const topValue = Math.max(item.start, item.end);
              const bottomValue = Math.min(item.start, item.end);
              const barY = y(topValue);
              const height = Math.max(2, y(bottomValue) - barY);
              const tone =
                item.kind === "total"
                  ? index === steps.length - 1
                    ? styles.waterfallLoss
                    : styles.waterfallRevenue
                  : item.kind === "subtotal"
                    ? item.amount < 0
                      ? styles.waterfallLoss
                      : item.amount > 0
                        ? styles.waterfallSubtotal
                        : styles.waterfallCost
                    : item.amount < 0
                      ? styles.waterfallCost
                      : styles.waterfallGain;
              const displayValue = `${item.amount < 0 ? "−" : item.kind === "change" ? "+" : ""}${decimal(Math.abs(amount(item.amount)), unit === "hundred" ? 2 : 1)}`;
              const valueY =
                height > 28 && item.kind === "change" ? barY + height / 2 + 4 : barY - 8;
              const valueClass =
                height > 28 && item.kind === "change"
                  ? `${styles.barValue} ${styles.barValueInside}`
                  : styles.barValue;
              const target = (
                [
                  "revenue",
                  "goods",
                  "gross",
                  "distribution",
                  "admin",
                  "otherOperating",
                  "exceptional",
                  "operating",
                  "finance",
                  "loss",
                ] as const
              )[index];
              const actionable =
                embedded || target === "goods" || target === "distribution" || target === "admin";
              const activate = () => {
                if (onSelect) onSelect(selected === target ? null : target);
                else if (target === "goods" || target === "distribution" || target === "admin")
                  setCostView(target);
              };
              return (
                <g
                  key={item.label}
                  role={actionable ? "button" : undefined}
                  tabIndex={actionable ? 0 : undefined}
                  data-metric-id={actionable ? target : undefined}
                  aria-label={
                    actionable
                      ? `${item.label}: ${displayValue} ${unitLabel}. Zobrazit detail`
                      : undefined
                  }
                  aria-pressed={
                    actionable ? (embedded ? selected === target : costView === target) : undefined
                  }
                  aria-controls={
                    actionable ? (embedded ? "overview-detail" : "cost-detail") : undefined
                  }
                  className={actionable ? styles.chartButton : undefined}
                  onClick={actionable ? activate : undefined}
                  onKeyDown={
                    actionable
                      ? (event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            activate();
                          }
                        }
                      : undefined
                  }
                >
                  {actionable && (
                    <rect
                      x={x - 12}
                      y={barY - 12}
                      width={barWidth + 24}
                      height={Math.max(height + 24, 44)}
                      fill="transparent"
                    />
                  )}
                  {index > 0 && item.kind === "change" && (
                    <line
                      x1={plot.x + step * (index - 1) + (step + barWidth) / 2}
                      x2={x}
                      y1={y(item.start)}
                      y2={y(item.start)}
                      className={styles.connector}
                    />
                  )}
                  <rect x={x} y={barY} width={barWidth} height={height} rx="4" className={tone} />
                  <text x={x + barWidth / 2} y={valueY} textAnchor="middle" className={valueClass}>
                    {displayValue}
                  </text>
                  <text
                    x={x + barWidth / 2}
                    y="343"
                    textAnchor="middle"
                    className={styles.categoryLabel}
                  >
                    {item.shortLabel.map((line, lineIndex) => (
                      <tspan key={line} x={x + barWidth / 2} dy={lineIndex === 0 ? 0 : 14}>
                        {line}
                      </tspan>
                    ))}
                  </text>
                </g>
              );
            })}
            <text x="1065" y="392" textAnchor="end" className={styles.axisLabel}>
              Výsledek se průběžně snižuje o náklady
            </text>
          </svg>
        </div>
        <figcaption className={styles.chartNote}>
          <span>
            Zahrnuje výjimečné položky, finanční náklady, podíl na výsledku přidružených společností
            a daň. Částka „finance a daň“ je jejich čistý souhrnný dopad v tomto zjednodušeném
            pohledu.
          </span>
          <span>{source(rohlikIncomeStatement2025.source, "Auditovaná výsledovka · s. 18")}</span>
        </figcaption>
        <details className={styles.compactDetails}>
          <summary>Výsledovka v tabulce</summary>
          <div className={styles.tableScroll}>
            <table>
              <caption>
                Rohlik Group · FY2025 · {unitLabel}. Mezisoučty se nepřičítají k nákladům.
              </caption>
              <thead>
                <tr>
                  <th scope="col">Položka</th>
                  <th scope="col">Hodnota</th>
                  <th scope="col">Typ</th>
                </tr>
              </thead>
              <tbody>
                {steps.map((item) => (
                  <tr key={item.label}>
                    <th scope="row">{item.label}</th>
                    <td>{decimal(amount(item.amount), unit === "hundred" ? 2 : 1)}</td>
                    <td>
                      {item.kind === "change"
                        ? "Příspěvek k výsledku"
                        : item.kind === "subtotal"
                          ? "Mezisoučet"
                          : "Celek"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </figure>
      {!embedded && (
        <div className={styles.costSection}>
          <div className={styles.costHeading}>
            <h3>Struktura nákladů</h3>
            <div className={styles.switcher} role="group" aria-label="Detail nákladů">
              {(
                [
                  ["goods", "Prodané zboží"],
                  ["distribution", "Prodej a distribuce"],
                  ["admin", "Správa"],
                ] as const
              ).map(([key, label]) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={costView === key}
                  aria-controls="cost-detail"
                  onClick={() => setCostView(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div id="cost-detail" className={styles.costDetail} aria-live="polite">
            <div key={costView} className={styles.detailReveal}>
              {costView === "goods" ? (
                <article className={styles.costCard}>
                  <h4>Prodané zboží</h4>
                  <strong className={styles.costTotal}>
                    €{decimal(statement.costOfSales)} <small>mil.</small>
                  </strong>
                  <p>
                    Náklad na prodané zboží:{" "}
                    {decimal((statement.costOfSales / statement.revenue) * 100)} % tržeb. Rozpad
                    podle sortimentu nebo dodavatelů výkaz neuvádí.
                  </p>
                  {source(statement.source, "Zdroj · výsledovka")}
                </article>
              ) : (
                <CostDetailCard
                  title={
                    costView === "distribution" ? "Prodej a distribuce" : "Správa a administrativa"
                  }
                  index={costView === "distribution" ? "01" : "02"}
                  total={
                    costView === "distribution"
                      ? statement.sellingAndDistribution
                      : statement.administrative
                  }
                  items={
                    costView === "distribution"
                      ? rohlikCostDetails2025.sellingAndDistribution
                      : rohlikCostDetails2025.administrative
                  }
                  sourceHref={rohlikCostDetails2025.source}
                  sourceLabel={
                    costView === "distribution" ? "Zdroj · poznámka 9.4" : "Zdroj · poznámka 9.5"
                  }
                />
              )}
            </div>
          </div>
          <p className={styles.costCaveat}>
            Účetní náklady nejsou totéž co platby: obsahují například i odpisy. Částky v milionech
            EUR, rok končící 30. 4. 2025.
          </p>
        </div>
      )}
    </section>
  );
}

function CostDetailCard({
  title,
  total,
  items,
  sourceHref,
  sourceLabel,
}: {
  title: string;
  index: string;
  total: number;
  items: ReadonlyArray<{ label: string; amount: number }>;
  sourceHref: string;
  sourceLabel: string;
}) {
  const max = Math.max(...items.map((item) => item.amount));
  return (
    <article className={styles.costCard}>
      <div className={styles.costCardHead}>
        <div>
          <span className={styles.costEyebrow}>NÁKLADOVÁ SKUPINA</span>
          <h4>{title}</h4>
        </div>
        <div className={styles.costCardTotal}>
          <strong>€{decimal(total)}</strong>
          <small>mil. · {decimal((total / rohlikIncomeStatement2025.revenue) * 100)} % tržeb</small>
        </div>
      </div>
      <div className={styles.costItems}>
        {items.map((item) => (
          <div className={styles.costItem} key={item.label}>
            <div className={styles.costItemLabel}>
              <span>{item.label}</span>
              <strong>{decimal(item.amount)}</strong>
            </div>
            <div className={styles.costItemTrack}>
              <i style={{ width: `${Math.max(1.3, (item.amount / max) * 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
      <small className={styles.costSource}>{source(sourceHref, sourceLabel)}</small>
    </article>
  );
}
