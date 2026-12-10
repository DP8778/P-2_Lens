import { rohlikFlow as flow } from "./rohlik-flow";
import {
  rohlikAudited,
  rohlikCostDetails2025 as costs,
  rohlikOtherDetails2025 as other,
  rohlikRevenueBreakdown2025 as revenue,
  rohlikRevenueDetail2025 as detail,
} from "./rohlik-research";

export type FlowDetailKey =
  | "primary"
  | "services"
  | "premium"
  | "revenue"
  | "totalIncome"
  | "goods"
  | "gross"
  | "income"
  | "otherOperating"
  | "exceptional"
  | "operating"
  | "finance"
  | "available"
  | "distribution"
  | "admin"
  | "other"
  | "costs"
  | "modelCosts"
  | "loss";
export type DetailRow = { label: string; amount: number; target?: FlowDetailKey };
export type DetailSection = {
  title: string;
  rows: readonly DetailRow[];
  note?: string;
  signed?: boolean;
};
export type FlowDetail = {
  title: string;
  metrics?: { label: string; value: string; note?: string }[];
  cards?: { title: string; text: string; status?: string }[];
  sections?: DetailSection[];
  regions?: readonly DetailRow[];
  caveat?: string;
  sources: { label: string; url: string }[];
};
export const flowNumber = (n: number) =>
  new Intl.NumberFormat("cs-CZ", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n);
export const flowMoney = (n: number) => `${flowNumber(n)} mil. EUR`;
const percent = (n: number) => `${flowNumber(n)} %`;
const s = flow.statement;
const previous = rohlikAudited[0];
const margin = (s.grossProfit / s.revenue) * 100;
const revenueSource = { label: "Členění tržeb · poznámka 4.1", url: revenue.source };
const statementSource = { label: "Konsolidovaná výsledovka", url: s.source };
const costSource = { label: "Rozpis nákladů · poznámky 9–11", url: costs.source };
const otherSource = { label: "Ostatní výnosy a finance · poznámka 9", url: other.source };
const regions = (key: "primary" | "services" | "premium") =>
  revenue.byRegion.map((region, i) => ({ label: region.label, amount: detail[key].regions[i] }));
const revenueMetrics = (value: number, before: number) => [
  { label: "Podíl na tržbách skupiny", value: percent((value / s.revenue) * 100) },
  {
    label: "Meziroční růst",
    value: `+${percent((value / before - 1) * 100)}`,
    note: `2024: ${flowMoney(before)} · opravené srovnání`,
  },
];
const costRows: DetailRow[] = [
  { label: "Prodej a distribuce", amount: s.sellingAndDistribution, target: "distribution" },
  { label: "Správa a administrativa", amount: s.administrative, target: "admin" },
  { label: "Finance, daň a další", amount: flow.otherCosts, target: "other" },
];
const marginDetail: FlowDetail = {
  title: "Kolik zbývá po nákladech na zboží?",
  metrics: [
    { label: "Hrubá marže skupiny", value: percent(margin), note: "Hrubý zisk ÷ všechny tržby" },
    {
      label: "Z každých 100 EUR tržeb zbývá",
      value: `${flowNumber(margin)} EUR`,
      note: "Před distribucí, správou, financemi a daní",
    },
    {
      label: "Změna hrubé marže",
      value: `+${flowNumber(margin - (previous.grossProfit / previous.revenue) * 100)} p. b.`,
      note: "Proti účetnímu roku 2024",
    },
  ],
  sections: [
    {
      title: "Rozdělení tržeb",
      rows: [
        { label: "Náklady na prodané zboží", amount: s.costOfSales },
        { label: "Hrubý zisk", amount: s.grossProfit },
      ],
      note: "Součet odpovídá tržbám celé skupiny.",
    },
  ],
  caveat:
    "Tohle je marže celé skupiny včetně služeb a předplatného. Samostatnou marži potravin ani jednotlivých produktů z těchto údajů určit nelze. Hrubý zisk ještě není konečný výdělek.",
  sources: [statementSource],
};
export const rohlikFlowDetails: Record<FlowDetailKey, FlowDetail> = {
  totalIncome: {
    title: "Výnosy použité ve srovnání",
    sections: [
      {
        title: "Složení",
        rows: [
          { label: "Tržby", amount: s.revenue, target: "revenue" },
          { label: "Ostatní výnosy a podíl", amount: flow.otherIncome, target: "income" },
        ],
      },
    ],
    caveat:
      "Zjednodušené účetní srovnání položek vedoucích k čistému výsledku; nejde o přijatou hotovost ani souhrn všech hrubých účetních výnosů.",
    sources: [statementSource],
  },
  modelCosts: {
    title: "Náklady použité ve srovnání",
    sections: [
      {
        title: "Složení",
        rows: [{ label: "Prodané zboží", amount: s.costOfSales, target: "goods" }, ...costRows],
      },
    ],
    caveat: "Účetní náklady nejsou totéž co odtok hotovosti. Čistá ztráta už není další náklad.",
    sources: [statementSource],
  },
  otherOperating: {
    title: "Ostatní provozní výnosy",
    sections: [{ title: "Rozpis provozních položek", rows: other.operating, signed: true }],
    caveat:
      "Nejde o součet všech ostatních příjmů v toku: ten zahrnuje i podíl přidružených společností.",
    sources: [otherSource],
  },
  exceptional: {
    title: "Výjimečné položky",
    caveat: "Náklad spojený s odměnami vázanými na akcie. Je již zahrnut v provozním výsledku.",
    sources: [statementSource, costSource],
  },
  operating: {
    title: "Provozní výsledek",
    metrics: [{ label: "Provozní marže", value: percent((s.operatingLoss / s.revenue) * 100) }],
    caveat:
      "Záporný provozní výsledek je účetní výsledek po provozních nákladech, nikoliv hotovostní tok.",
    sources: [statementSource],
  },
  finance: {
    title: "Finance, podíl a daň",
    sections: [
      {
        title: "Čistý souhrnný dopad",
        signed: true,
        rows: [
          { label: "Čisté finanční náklady", amount: s.netFinance },
          { label: "Podíl na výsledku přidružených společností", amount: s.associateProfit },
          { label: "Daň z příjmů", amount: s.incomeTax },
        ],
      },
    ],
    caveat:
      "Tento krok waterfallu nezahrnuje výjimečné položky; ty jsou už součástí provozního výsledku.",
    sources: [statementSource],
  },
  primary: {
    title: "Co je uvnitř této částky?",
    metrics: revenueMetrics(revenue.byType[0].amount, detail.primary.previous),
    cards: [
      {
        title: "Potraviny a další zboží",
        text: "Prodej zboží zákazníkům, bez DPH a po slevách.",
        status: "Samostatná částka nezveřejněna",
      },
      {
        title: "Doručení",
        text: "Poplatky zákazníků za dopravu jsou součástí ceny objednávky. Kolik za ni celkem zaplatili, výkaz neodděluje.",
        status: "Samostatná částka nezveřejněna",
      },
      {
        title: "Lékárna",
        text: "Do tržeb vstupuje provize za zprostředkování. Celá hodnota lékárenského nákupu patří lékárně.",
        status: "Samostatná provize nezveřejněna",
      },
    ],
    regions: regions("primary"),
    caveat:
      "Rozpad podle sortimentu není zveřejněný. Přepínač „Podle zemí“ ukazuje dostupné auditované rozdělení této kategorie.",
    sources: [
      revenueSource,
      { label: "Pravidla vykazování tržeb", url: detail.policySource },
      { label: "Lékárenské provize", url: detail.pharmacyAndServicesSource },
    ],
  },
  services: {
    title: "Za jaké služby Rohlík dostává zaplaceno?",
    metrics: revenueMetrics(revenue.byType[1].amount, detail.services.previous),
    cards: [
      {
        title: "Propagace značek",
        text: "Výroční zpráva zmiňuje marketingovou spolupráci například s Danone a Coca-Colou a reklamní partnerství s VISA a Audi. Firmy platí za propagaci, ne za nákup potravin.",
      },
      {
        title: "Datové služby",
        text: "Účetní pravidla zmiňují i prodej datových služeb. Jejich podobu ani samostatnou částku dále nerozvádějí.",
      },
      {
        title: "Další služby",
        text: "Zbývající služby výkaz jednotlivě nejmenuje. Podíl dat, marketingu a ostatních služeb samostatně nevyčísluje.",
      },
    ],
    regions: regions("services"),
    caveat:
      "Celou částku nelze označit jen za reklamu. Podrobnější číselné rozdělení služeb v auditované tabulce chybí.",
    sources: [
      revenueSource,
      { label: "Datové, marketingové a další služby", url: detail.pharmacyAndServicesSource },
      {
        label: "Příklady reklamní spolupráce",
        url: detail.policySource.replace("#page=24", "#page=10"),
      },
    ],
  },
  premium: {
    title: "Příjem z placeného členství",
    metrics: revenueMetrics(revenue.byType[2].amount, detail.premium.previous),
    cards: [
      {
        title: "Předplatné Premium / Xtra",
        text: "Členské poplatky za prémiový účet; program byl v dubnu 2025 přejmenován na Xtra.",
      },
      {
        title: "Jak vzniká tržba",
        text: "Předplatné se do tržeb rozpočítává po dobu členství, i když zákazník zaplatí předem.",
      },
    ],
    regions: regions("premium"),
    caveat:
      "Počet platících členů ani průměrnou cenu členství tato tabulka neuvádí. Dělení částky dnešním ceníkem by neposkytlo spolehlivý počet členů.",
    sources: [
      revenueSource,
      { label: "Účtování členských poplatků", url: detail.policySource },
      { label: "Přechod na Xtra", url: detail.policySource.replace("#page=24", "#page=9") },
    ],
  },
  revenue: {
    title: "Kde skupina vytváří tržby?",
    metrics: [
      { label: "Meziroční růst", value: `+${percent((s.revenue / previous.revenue - 1) * 100)}` },
      { label: "Přírůstek proti roku 2024", value: flowMoney(s.revenue - previous.revenue) },
    ],
    sections: [{ title: "Tržby podle zemí", rows: revenue.byRegion }],
    caveat:
      "Konsolidované tržby celé skupiny, bez DPH a po slevách. Nejde pouze o český Rohlik.cz ani o objem přijaté hotovosti.",
    sources: [revenueSource],
  },
  goods: marginDetail,
  gross: marginDetail,
  distribution: {
    title: "Co stojí prodej a doručení?",
    metrics: [
      {
        label: "Z každých 100 EUR tržeb",
        value: `${flowNumber((s.sellingAndDistribution / s.revenue) * 100)} EUR`,
      },
      {
        label: "Kurýři a agenturní pracovníci",
        value: percent((costs.sellingAndDistribution[0].amount / s.sellingAndDistribution) * 100),
        note: "Podíl na prodejních a distribučních nákladech",
      },
    ],
    sections: [{ title: "Rozpad nákladů", rows: costs.sellingAndDistribution }],
    caveat:
      "Jde o náklady firmy, nikoli dopravné účtované zákazníkům. Odpisy představují účetní rozložení pořizovací ceny majetku.",
    sources: [costSource],
  },
  admin: {
    title: "Co zahrnuje zázemí firmy?",
    sections: [{ title: "Rozpad správy a administrativy", rows: costs.administrative }],
    sources: [costSource],
  },
  other: {
    title: "Co zbývá za souhrnným názvem?",
    sections: [
      {
        title: "Tři účetní položky",
        rows: [
          { label: "Čisté finanční náklady", amount: -s.netFinance },
          { label: "Odměny vázané na akcie (výjimečná položka)", amount: -s.exceptionalItems },
          { label: "Daň z příjmů, čistá", amount: -s.incomeTax },
        ],
      },
      {
        title: "Uvnitř finančních nákladů",
        rows: other.finance,
        signed: true,
        note: "Výnos z vkladů snižuje náklady na úroky. Tyto částky už jsou zahrnuté výše.",
      },
    ],
    caveat:
      "Daň může vzniknout i při ztrátě skupiny: jednotlivé společnosti a země mají vlastní daňovou pozici. Částka zahrnuje i odloženou daň.",
    sources: [otherSource, costSource],
  },
  income: {
    title: "Z čeho se skládají ostatní výnosy?",
    sections: [
      {
        title: "Ostatní provozní výnosy a náklady, čisté",
        rows: other.operating,
        signed: true,
        note: `Čistý součet: ${flowMoney(s.otherOperatingIncome)}.`,
      },
      {
        title: "Podíl na výsledku přidružené společnosti",
        rows: [{ label: "Zdravá lednice", amount: s.associateProfit }],
        note: "Podíl na zisku firmy provozující lednice s občerstvením.",
      },
    ],
    caveat:
      "Ostatní výnosy nejsou totéž co „Ostatní služby“ vlevo v grafu. Zahrnují například nájemné a čisté účetní rozdíly.",
    sources: [otherSource],
  },
  available: {
    title: "Z čeho se pokrývají další náklady?",
    sections: [
      {
        title: "Výpočet částky k porovnání",
        rows: [
          { label: "Hrubý zisk", amount: s.grossProfit, target: "gross" },
          { label: "Ostatní výnosy a podíl", amount: flow.otherIncome, target: "income" },
        ],
      },
    ],
    caveat:
      "Tento mezisoučet pomáhá porovnat výnosy s dalšími náklady. Není zůstatkem na účtu ani samostatnou položkou výsledovky.",
    sources: [statementSource],
  },
  costs: {
    title: "Kam směřují další náklady?",
    sections: [{ title: "Rozdělení nákladů · klikni pro podrobnosti", rows: costRows }],
    sources: [statementSource, costSource],
  },
  loss: {
    title: "Proč končí hospodaření ve ztrátě?",
    metrics: [
      { label: "Čistá marže", value: percent((s.netLoss / s.revenue) * 100) },
      { label: "Zmenšení ztráty proti roku 2024", value: flowMoney(s.netLoss - previous.netLoss) },
    ],
    sections: [
      {
        title: "Od hrubého zisku k čistému výsledku",
        signed: true,
        rows: [
          { label: "Hrubý zisk", amount: s.grossProfit, target: "gross" },
          { label: "+ Ostatní výnosy a podíl", amount: flow.otherIncome, target: "income" },
          ...costRows.map((row) => ({ ...row, label: `− ${row.label}`, amount: -row.amount })),
        ],
        note: `Výsledek: ${flowMoney(s.netLoss)}. Součet počítáme z nezaokrouhlených částek.`,
      },
    ],
    caveat:
      "Ztráta neříká, o kolik se snížila hotovost. Výsledovka obsahuje například odpisy a akciové odměny; peněžní toky zachycuje jiný výkaz.",
    sources: [statementSource],
  },
};
