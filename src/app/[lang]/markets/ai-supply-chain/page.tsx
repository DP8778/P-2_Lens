import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/getDictionary";
import styles from "./page.module.css";

const video = "https://www.youtube.com/watch?v=esiURuO5f6Y&t=362s";

const copy = {
  cs: {
    back: "← Zpět na Markets", eyebrow: "TÉMA / AI INFRASTRUKTURA", title: "Když objednávky předběhnou poptávku",
    lead: "Výrobce serverů nakupuje komponenty dřív, než zákazník převezme hotový systém. Co se stane, pokud se mezitím změní cena pamětí nebo tempo výstavby datových center?",
    context: "Otázka pro čtení výsledků Dellu a HPE", note: "Schéma vztahů, nikoli graf finančních dat",
    chainTitle: "Tři články jednoho řetězce", chainIntro: "Riziko se nepřenáší automaticky. Rozhodují konkrétní smlouvy, skladba zásob a možnost upravit cenu hotového serveru.",
    nodes: [
      { label: "01 / KOMPONENTY", title: "Výrobci pamětí", body: "Dodávají paměti a další díly. Jejich výrobní kapacita a ceny ovlivňují náklady dalšího článku." },
      { label: "02 / SESTAVENÍ", title: "Dell · HPE · další", body: "Zajišťují díly, skládají servery a dodávají je zákazníkům. Sledujeme zásoby, závazky k nákupu a marži." },
      { label: "03 / POPTÁVKA", title: "Provozovatelé AI", body: "Objednávají výpočetní kapacitu. Důležité je, kdy objednávku převezmou, zaplatí a za jakých podmínek ji mohou změnit." },
    ],
    signalsTitle: "Co hledat ve výkazech", signalsIntro: "Samotný růst zásob nebo backlogu není verdikt. Tři údaje je potřeba číst společně.",
    signals: [
      { index: "01", title: "Zásoby", question: "Rostou rychleji než dodávky?", body: "Rozlišuj suroviny, rozpracované výrobky a hotové servery. Užitečný je vývoj vůči tržbám, nákladům na prodej a odpisům zásob.", where: "Rozvaha a poznámky k zásobám" },
      { index: "02", title: "Nákupní závazky", question: "Kolik dílů je objednáno dopředu?", body: "Ověř splatnost, závaznost a případné možnosti změny odběru. Závazek k nákupu není totéž co již vykázaný dluh ani okamžitá ztráta.", where: "Poznámky k závazkům a smlouvám" },
      { index: "03", title: "Kvalita objednávek", question: "Co vlastně kryje backlog?", body: "Zkoumej podmínky zrušení, cenových úprav, plateb a předání. Ne všechny zákaznické objednávky mají stejnou sílu; nelze předpokládat, že jsou všechny zrušitelné.", where: "Backlog, RPO a komentář vedení" },
    ],
    scenarioTitle: "Dvě možné cesty", scenarios: [
      { label: "POSTUPNÉ ZPOMALENÍ", title: "Čas na přizpůsobení", body: "Při postupné změně poptávky mohou firmy upravovat nákupy a ceny v dalších cyklech. Dopad závisí na délce smluv a obratu zásob." },
      { label: "PRUDKÝ OBRAT", title: "Tlak ve stejnou chvíli", body: "Při náhlém výpadku objednávek se mohou potkat dražší skladové díly, dřívější nákupní závazky a slabší prodejní ceny. Je to scénář k ověření, nikoli předpověď." },
    ],
    companiesTitle: "Otevřít firmy v Lens", companiesIntro: "Porovnej výrobce serverů s dodavatelem pamětí. Konkrétní závěry dělej až z jejich aktuálních výkazů.",
    sourceTitle: "Odkud přišla otázka", source: "Podnětem je pasáž podcastu XTB o zásobách a závazcích Dellu a HPE od 6. minuty. Tato stránka převádí debatu na otázky pro vlastní analýzu; tvrzení o konkrétních smlouvách a aktuálních číslech je nutné ověřit v primárních výkazech.", listen: "Pustit pasáž podcastu ↗",
  },
  en: {
    back: "← Back to Markets", eyebrow: "TOPIC / AI INFRASTRUCTURE", title: "When orders outpace demand",
    lead: "Server makers buy components before customers accept finished systems. What happens if memory prices or data-center buildout plans change in between?",
    context: "A question for reading Dell and HPE results", note: "Relationship diagram, not a financial data chart",
    chainTitle: "Three links in one chain", chainIntro: "Risk does not transfer automatically. Specific contracts, inventory composition, and the ability to reprice a finished server matter.",
    nodes: [
      { label: "01 / COMPONENTS", title: "Memory makers", body: "They supply memory and other parts. Their capacity and prices affect the next link's costs." },
      { label: "02 / ASSEMBLY", title: "Dell · HPE · others", body: "They secure parts, assemble servers, and deliver them to customers. Watch inventory, purchase commitments, and margins." },
      { label: "03 / DEMAND", title: "AI operators", body: "They order compute capacity. What matters is when they accept and pay for it, and under what terms they may change an order." },
    ],
    signalsTitle: "What to check in filings", signalsIntro: "Inventory or backlog growth alone is not a verdict. Read these three signals together.",
    signals: [
      { index: "01", title: "Inventory", question: "Is it growing faster than deliveries?", body: "Separate raw materials, work in progress, and finished servers. Compare trends with revenue, cost of sales, and write-downs.", where: "Balance sheet and inventory notes" },
      { index: "02", title: "Purchase commitments", question: "How many parts are ordered in advance?", body: "Check timing, binding terms, and options to change quantities. A purchase commitment is neither recognized debt nor an immediate loss.", where: "Commitments and contract notes" },
      { index: "03", title: "Order quality", question: "What does the backlog actually cover?", body: "Examine cancellation, repricing, payment, and acceptance terms. Customer orders vary; do not assume all can be cancelled.", where: "Backlog, RPO, management commentary" },
    ],
    scenarioTitle: "Two possible paths", scenarios: [
      { label: "GRADUAL SLOWDOWN", title: "Time to adjust", body: "A gradual shift may allow companies to adjust purchases and prices over subsequent cycles. The effect depends on contract duration and inventory turnover." },
      { label: "SHARP REVERSAL", title: "Pressure at once", body: "A sudden drop in orders could combine higher-cost inventory, earlier purchase commitments, and weaker selling prices. This is a scenario to test, not a forecast." },
    ],
    companiesTitle: "Explore companies in Lens", companiesIntro: "Compare server makers with a memory supplier. Draw company-specific conclusions from current filings.",
    sourceTitle: "Why this question", source: "Inspired by an XTB podcast segment on Dell and HPE inventory and commitments starting at minute six. This page turns that discussion into research questions; verify company-specific contracts and current figures in primary filings.", listen: "Play the podcast segment ↗",
  },
};

const companies = [
  { symbol: "DELL", name: "Dell Technologies", id: "twelvedata:XNYS:DELL" },
  { symbol: "HPE", name: "Hewlett Packard Enterprise", id: "twelvedata:XNYS:HPE" },
  { symbol: "MU", name: "Micron Technology", id: "twelvedata:XNGS:MU" },
];

export default async function AiSupplyChainPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = lang === "en-US" ? copy.en : copy.cs;

  return <main className={styles.page}>
    <Link className={styles.back} href={`/${lang}/markets`}>{t.back}</Link>
    <header className={styles.hero}>
      <div className={styles.eyebrow}>{t.eyebrow}<span>01 / 03</span></div>
      <h1>{t.title}</h1><p className={styles.lead}>{t.lead}</p>
      <div className={styles.heroFoot}><span>{t.context}</span><a href="#signals">↓ {t.signalsTitle}</a></div>
    </header>

    <section className={styles.section} aria-labelledby="chain-title">
      <div className={styles.sectionHead}><div><span className={styles.number}>01 / MODEL</span><h2 id="chain-title">{t.chainTitle}</h2></div><p>{t.chainIntro}</p></div>
      <div className={styles.chain} role="group" aria-label={t.note}>
        {t.nodes.map((node) => <article className={styles.node} key={node.label}><span>{node.label}</span><h3>{node.title}</h3><p>{node.body}</p></article>)}
      </div><p className={styles.diagramNote}>{t.note}</p>
    </section>

    <section className={styles.section} id="signals" aria-labelledby="signals-title">
      <div className={styles.sectionHead}><div><span className={styles.number}>02 / CHECKLIST</span><h2 id="signals-title">{t.signalsTitle}</h2></div><p>{t.signalsIntro}</p></div>
      <div className={styles.signals}>{t.signals.map((signal) => <article className={styles.signal} key={signal.index}><span className={styles.signalIndex}>{signal.index}</span><div><h3>{signal.title}</h3><strong>{signal.question}</strong><p>{signal.body}</p><small>{signal.where}</small></div></article>)}</div>
    </section>

    <section className={styles.section} aria-labelledby="scenario-title">
      <div className={styles.sectionHead}><div><span className={styles.number}>03 / SCENARIOS</span><h2 id="scenario-title">{t.scenarioTitle}</h2></div></div>
      <div className={styles.scenarios}>{t.scenarios.map((scenario) => <article key={scenario.label}><span>{scenario.label}</span><h3>{scenario.title}</h3><p>{scenario.body}</p></article>)}</div>
    </section>

    <section className={styles.footer} aria-labelledby="companies-title"><div><h2 id="companies-title">{t.companiesTitle}</h2><p>{t.companiesIntro}</p></div><div className={styles.companyLinks}>{companies.map((company) => <Link key={company.symbol} href={`/${lang}/assets/${encodeURIComponent(company.id)}`}><strong>{company.symbol}</strong><span>{company.name}</span><span aria-hidden="true">↗</span></Link>)}</div></section>
    <aside className={styles.source}><h2>{t.sourceTitle}</h2><p>{t.source}</p><a href={video} target="_blank" rel="noopener noreferrer">{t.listen}</a></aside>
  </main>;
}
