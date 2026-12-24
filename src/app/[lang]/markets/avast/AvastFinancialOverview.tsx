"use client";
import { useId, useState } from "react";
import { avastResearch as research } from "@/lib/finance/avast-research";
import ResearchChartSelect from "@/components/company/ResearchChartSelect";
import surface from "@/components/company/ResearchSurface.module.css";
import graph from "../rohlik/IncomeFlowV2.module.css";
import page from "../rohlik/page.module.css";
import styles from "./avast.module.css";
const s = research.income[0];
const n = (v: number) =>
  v.toLocaleString("cs-CZ", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const data = {
  direct: {
    label: "Předplatné zákazníků",
    value: research.revenueStreams2021[0].value,
    note: "Consumer Direct: placené produkty pro zabezpečení, soukromí a výkon zařízení. Zahrnuje počítače i mobilní zařízení.",
  },
  indirect: {
    label: "Partnerské kanály",
    value: research.revenueStreams2021[1].value,
    note: "Consumer Indirect: spolupráce s operátory, bezpečný prohlížeč, distribuce softwaru třetích stran, nástroje pro e-commerce a mobilní reklama.",
  },
  smb: {
    label: "Malé a střední firmy",
    value: research.revenueStreams2021[2].value,
    note: "SMB: bezpečnostní produkty a služby pro malé a střední podniky.",
  },
  other: {
    label: "Ostatní tržby",
    value: research.revenueStreams2021[3].value,
    note: "Zbývající a ukončované spotřebitelské aktivity. Nejde o nový samostatný produktový segment.",
  },
  revenue: {
    label: "Tržby celkem",
    value: s.revenue,
    note: "Výnosy vykázané v roce 2021. Předplatné se do tržeb promítá postupně po dobu poskytování služby, ne celé při přijetí platby.",
  },
  goods: {
    label: "Náklady na služby",
    value: s.costOfRevenue,
    note:
      "Cost of revenues: distribuce, provize, platební poplatky, licence, podpora a odpisy. Z tržeb po nich zbývá hrubá marže " +
      n((s.grossProfit / s.revenue) * 100) +
      " %.",
  },
  gross: {
    label: "Hrubý zisk",
    value: s.grossProfit,
    note:
      "Tržby po nákladech na poskytování služeb. Hrubá marže " +
      n((s.grossProfit / s.revenue) * 100) +
      " %. Následují náklady na prodej, vývoj a správu.",
  },
  costs: {
    label: "Provozní náklady",
    value: s.operatingCosts,
    note: "Náklady na prodej a marketing, výzkum a vývoj a správu. Účetní náklady zahrnují také akciové odměny a odpisy.",
  },
  operating: {
    label: "Provozní zisk",
    value: s.operatingProfit,
    note:
      "Výsledek běžného provozu před výsledkem prodeje podnikové činnosti, financováním a daní. Provozní marže " +
      n((s.operatingProfit / s.revenue) * 100) +
      " %.",
  },
  adjustments: {
    label: "Prodej části firmy a finance",
    value: s.disposalGain + s.interestIncome - s.interestExpense + s.otherFinanceNet,
    note: "Čistý kladný příspěvek. Obsahuje jednorázový zisk z prodeje Family Safety 47,0 mil. USD, úrokové výnosy 0,2, úrokové náklady −26,8 a ostatní finanční výsledek +35,3. Není součástí tržeb.",
  },
  tax: {
    label: "Daň z příjmů",
    value: s.tax,
    note: "Náklad na daň z příjmů vykázaný ve výsledovce, nikoliv nutně daň zaplacená v daném roce.",
  },
  net: {
    label: "Čistý zisk",
    value: s.netIncome,
    note:
      "Provozní zisk + prodej části firmy a čistý finanční výsledek − daň. Čistá marže " +
      n((s.netIncome / s.revenue) * 100) +
      " %. Čistý zisk není peněžní tok.",
  },
};
type Key = keyof typeof data;
const positions: { key: Key; x: number; y: number; width?: number; tone: string }[] = [
  { key: "direct", x: 30, y: 100, tone: "blue" },
  { key: "indirect", x: 30, y: 255, tone: "blue" },
  { key: "smb", x: 30, y: 365, tone: "blue" },
  { key: "other", x: 30, y: 480, tone: "blue" },
  { key: "revenue", x: 365, y: 250, width: 205, tone: "teal" },
  { key: "goods", x: 710, y: 110, tone: "amber" },
  { key: "gross", x: 710, y: 300, tone: "teal" },
  { key: "operating", x: 1050, y: 205, width: 215, tone: "teal" },
  { key: "costs", x: 1050, y: 425, width: 215, tone: "slate" },
  { key: "net", x: 1320, y: 205, width: 220, tone: "teal" },
];
const unit = 120 / s.revenue;
const ribbon = (x1: number, x2: number, y1: number, y2: number, h: number) =>
  `M${x1} ${y1} C${x1 + 75} ${y1} ${x2 - 75} ${y2} ${x2} ${y2} V${y2 + h} C${x2 - 75} ${y2 + h} ${x1 + 75} ${y1 + h} ${x1} ${y1 + h}Z`;
const links = [
  { key: "direct", d: ribbon(209, 375, 100, 250, data.direct.value * unit), tone: "income" },
  {
    key: "indirect",
    d: ribbon(209, 375, 290, 250 + data.direct.value * unit, data.indirect.value * unit),
    tone: "income",
  },
  {
    key: "smb",
    d: ribbon(
      209,
      375,
      400,
      250 + (data.direct.value + data.indirect.value) * unit,
      data.smb.value * unit,
    ),
    tone: "income",
  },
  {
    key: "other",
    d: ribbon(209, 375, 510, 370 - data.other.value * unit, data.other.value * unit),
    tone: "income",
  },
  { key: "goods", d: ribbon(559, 720, 250, 146, s.costOfRevenue * unit), tone: "amber" },
  {
    key: "gross",
    d: ribbon(559, 720, 250 + s.costOfRevenue * unit, 300, s.grossProfit * unit),
    tone: "teal",
  },
  { key: "operating", d: ribbon(889, 1060, 300, 235, s.operatingProfit * unit), tone: "teal" },
  {
    key: "costs",
    d: ribbon(889, 1060, 300 + s.operatingProfit * unit, 450, s.operatingCosts * unit),
    tone: "amber",
  },
] as const;
const steps: [Key, number, "total" | "change" | "subtotal"][] = [
  ["revenue", s.revenue, "total"],
  ["goods", -s.costOfRevenue, "change"],
  ["gross", s.grossProfit, "subtotal"],
  ["costs", -s.operatingCosts, "change"],
  ["operating", s.operatingProfit, "subtotal"],
  ["adjustments", data.adjustments.value, "change"],
  ["tax", -s.tax, "change"],
  ["net", s.netIncome, "total"],
];
export default function AvastFinancialOverview() {
  const [view, setView] = useState<"flow" | "waterfall">("flow");
  const [selected, setSelected] = useState<Key | null>(null);
  const id = useId().replace(/:/g, "");
  const detailId = `${id}-detail`;
  const choose = (key: Key) => setSelected((previous) => (previous === key ? null : key));
  return (
    <section className={`${graph.card} ${page.overview}`} aria-labelledby={`${id}-heading`}>
      <header className={`${graph.header} ${page.overviewHeader} ${surface.dark}`}>
        <div>
          <h1 id={`${id}-heading`}>Avast</h1>
          <p>
            Historický profil samostatného Avastu za rok 2021. Od září 2022 patří do skupiny Gen
            Digital.
          </p>
        </div>
        <div className={page.overviewFacts} aria-label="Hospodaření za rok 2021 v kostce">
          <div className={page.overviewFactsTop}>
            <span>FY2021 · AUDIT IFRS</span>
            <span>1. 1. – 31. 12. 2021</span>
          </div>
          <dl className={page.overviewFactGrid}>
            <div className={page.overviewFactRevenue}>
              <dt>Tržby</dt>
              <dd>{n(s.revenue)} mil. USD</dd>
            </div>
            <div className={page.overviewFactMargin}>
              <dt>Hrubá marže</dt>
              <dd>{n((s.grossProfit / s.revenue) * 100)} %</dd>
            </div>
            <div className={page.overviewFactLoss}>
              <dt>Čistý zisk</dt>
              <dd>{n(s.netIncome)} mil. USD</dd>
            </div>
          </dl>
        </div>
      </header>
      <div className={page.chartToolbar}>
        <ResearchChartSelect
          id={`${id}-chart-type`}
          options={[
            { value: "flow", label: "Tok tržeb" },
            { value: "waterfall", label: "Od tržeb k výsledku" },
          ]}
          value={view}
          onChange={setView}
        />
      </div>
      {view === "flow" ? (
        <div
          className={`${graph.viewport} ${graph.embedded}`}
          tabIndex={0}
          role="region"
          aria-label="Tok tržeb Avastu; na malé obrazovce posuvný vodorovně"
        >
          <div className={`${graph.canvas} ${styles.canvas}`}>
            <svg
              className={graph.flows}
              viewBox="0 0 1570 580"
              preserveAspectRatio="none"
              role="img"
              aria-label="Tržby 941,1, náklady na služby 149,5, hrubý zisk 791,6, provozní náklady 397,0 a provozní zisk 394,6 milionů USD. Po ostatních vlivech +55,7 a dani 101,9 činí čistý zisk 348,4 milionu USD."
            >
              <defs>
                <linearGradient id={`${id}-income`}>
                  <stop stopColor="var(--flow-income-start)" />
                  <stop offset="1" stopColor="var(--flow-income-end)" />
                </linearGradient>
                <linearGradient id={`${id}-teal`}>
                  <stop stopColor="var(--flow-margin-start)" />
                  <stop offset="1" stopColor="var(--flow-margin-end)" />
                </linearGradient>
                <linearGradient id={`${id}-amber`}>
                  <stop stopColor="var(--flow-cost-start)" />
                  <stop offset="1" stopColor="var(--flow-cost-end)" />
                </linearGradient>
              </defs>
              {links.map((l) => (
                <path
                  key={l.key}
                  d={l.d}
                  fill={`url(#${id}-${l.tone})`}
                  opacity={selected && selected !== l.key ? ".45" : ".8"}
                />
              ))}
              <path d="M1265 260 H1325" className={graph.connector} />
            </svg>
            {positions.map(({ key, x, y, width = 190, tone }) => (
              <button
                key={key}
                type="button"
                aria-pressed={selected === key}
                aria-controls={detailId}
                className={`${graph.node} ${graph[tone]} ${key === "revenue" ? graph.revenueNode : ""} ${key === "direct" ? graph.primary : ""} ${selected === key ? graph.selected : ""}`}
                style={{
                  left: `${(x / 1570) * 100}%`,
                  top: `calc(${y}px * var(--flow-density, 1))`,
                  width: `${(width / 1570) * 100}%`,
                }}
                onClick={() => choose(key)}
              >
                <span>{data[key].label}</span>
                <strong>{n(data[key].value)} mil. USD</strong>
              </button>
            ))}
            <div className={styles.adjustments}>
              <button
                type="button"
                aria-controls={detailId}
                aria-pressed={selected === "adjustments"}
                onClick={() => choose("adjustments")}
              >
                + {n(data.adjustments.value)} · prodej a finance
              </button>
              <button
                type="button"
                aria-controls={detailId}
                aria-pressed={selected === "tax"}
                onClick={() => choose("tax")}
              >
                − {n(s.tax)} · daň
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          className={page.waterfallScroll}
          role="region"
          aria-label="Waterfall výsledovky Avastu; posuvný vodorovně"
          tabIndex={0}
        >
          <svg
            className={page.waterfall}
            viewBox="0 0 1100 405"
            role="group"
            aria-labelledby={`${id}-waterfall-title`}
          >
            <title id={`${id}-waterfall-title`}>
              Avast 2021: od tržeb 941,1 k čistému zisku 348,4 milionu USD
            </title>
            {[0, 250, 500, 750, 1000].map((t) => (
              <g key={t}>
                <line
                  x1="60"
                  x2="1070"
                  y1={330 - t * 0.28}
                  y2={330 - t * 0.28}
                  className={page.chartGrid}
                />
                <text x="45" y={334 - t * 0.28} textAnchor="end" className={page.axisLabel}>
                  {t}
                </text>
              </g>
            ))}
            {(() => {
              let running = 0;
              return steps.map(([key, value, kind], i) => {
                const start = kind === "change" ? running : 0;
                const end = kind === "change" ? running + value : value;
                running = end;
                const x = 85 + i * 126;
                const y = 330 - Math.max(start, end) * 0.28;
                const h = Math.max(2, Math.abs(end - start) * 0.28);
                return (
                  <g
                    key={key}
                    role="button"
                    tabIndex={0}
                    aria-label={`${data[key].label}: ${n(value)} mil. USD. Zobrazit detail`}
                    aria-pressed={selected === key}
                    aria-controls={detailId}
                    className={page.chartButton}
                    onClick={() => choose(key)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        choose(key);
                      }
                    }}
                  >
                    <rect
                      x={x - 8}
                      y={y - 10}
                      width="72"
                      height={Math.max(44, h + 20)}
                      fill="transparent"
                    />
                    {kind === "change" && i > 0 && (
                      <line
                        x1={x - 70}
                        x2={x}
                        y1={330 - start * 0.28}
                        y2={330 - start * 0.28}
                        className={page.connector}
                      />
                    )}
                    <rect
                      x={x}
                      y={y}
                      width="56"
                      height={h}
                      rx="4"
                      className={value < 0 ? page.waterfallCost : page.waterfallRevenue}
                    />
                    <text x={x + 28} y={y - 10} textAnchor="middle" className={page.barValue}>
                      {value > 0 && kind === "change" ? "+" : ""}
                      {n(value)}
                    </text>
                    <text x={x + 28} y="356" textAnchor="middle" className={page.categoryLabel}>
                      {(key === "adjustments"
                        ? ["Prodej části firmy", "a finance"]
                        : data[key].label.split(" ")
                      ).map((word, j) => (
                        <tspan key={j} x={x + 28} dy={j ? 13 : 0}>
                          {word}
                        </tspan>
                      ))}
                    </text>
                  </g>
                );
              });
            })()}
          </svg>
        </div>
      )}
      <div id={detailId} aria-live="polite">
        {selected && (
          <div className={styles.detail}>
            <header>
              <div>
                <h2>{data[selected].label}</h2>
                <strong>{n(data[selected].value)} mil. USD</strong>
              </div>
              <button type="button" aria-label="Zavřít detail" onClick={() => setSelected(null)}>
                ×
              </button>
            </header>
            <p>{data[selected].note}</p>
            {selected === "goods" && (
              <dl>
                {Object.entries(research.costOfRevenue2021)
                  .filter(([k]) => k !== "total")
                  .map(([key, v]) => (
                    <div key={key}>
                      <dt>
                        {
                          {
                            amortisation: "Amortizace",
                            depreciation: "Odpisy",
                            supportStaff: "Zaměstnanci podpory",
                            sharePayments: "Akciové odměny",
                            digitalDistribution: "Digitální distribuce",
                            thirdPartyLicenses: "Licence třetích stran",
                            otherSupport: "Ostatní podpora",
                            commissionsPaymentFees: "Provize a platební poplatky",
                          }[key]
                        }
                      </dt>
                      <dd>{n(v)}</dd>
                    </div>
                  ))}
              </dl>
            )}
            {selected === "costs" && (
              <dl>
                {[
                  ["Prodej a marketing", s.salesMarketing],
                  ["Výzkum a vývoj", s.researchDevelopment],
                  ["Správa", s.generalAdministrative],
                ].map(([label, v]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{n(Number(v))}</dd>
                  </div>
                ))}
              </dl>
            )}
            <a href={research.sources.fy2021} target="_blank" rel="noopener noreferrer">
              Výsledovka a poznámky 5, 8–9 · SEC
            </a>
          </div>
        )}
      </div>
      <div className={graph.caption}>
        <span>
          Audit IFRS · historická výsledovka Avastu, 2021. Barevné toky jsou úměrné částkám;
          přerušovaná spojnice znázorňuje výpočet čistého zisku.
        </span>
        <a href={research.sources.fy2021} target="_blank" rel="noopener noreferrer">
          Výkaz a zdrojové poznámky
        </a>
      </div>
    </section>
  );
}
