"use client";

import { useRef, useState } from "react";
import styles from "./page.module.css";

type News = {
  researchedAt: string;
  from: string;
  items: {
    title?: string;
    text: string;
    eventDate: string;
    sources: { title: string; url: string; domain: string }[];
  }[];
};
// Datovaný redakční výběr pro ukázku produktu; nejde o živý přehled.
const snapshot: News["items"] = [
  {
    eventDate: "2026-12-02",
    title: "Expanze a možný vstup na burzu",
    text: "Vedení na investorské konferenci mluvilo o dalším růstu a Polsku jako možném trhu. IPO zůstává možností, nikoli oznámeným plánem.",
    sources: [
      {
        title: "Rohlik Group CEO o expanzi a možném IPO",
        domain: "J&T Banka",
        url: "https://www.jtbank.cz/clanky/comments/j3icix5wkd-rohlik-group-ceo-o-expanzi-a-moznem-ipo",
      },
    ],
  },
  {
    eventDate: "2026-11-19",
    title: "Nové centrum v Opatovicích",
    text: "Rohlík otevřel logistický areál spojující vychystávání objednávek s distribucí. Je to další krok ve zvyšování kapacity v Česku.",
    sources: [
      {
        title: "Otevření centra v Opatovicích",
        domain: "Rohlík / LinkedIn",
        url: "https://cz.linkedin.com/posts/rohlik-cz_velk%C3%BD-miln%C3%ADk-pro-rohl%C3%ADk-v-%C4%8Desku-ofici%C3%A1ln%C4%9B-activity-7528717362867367936-gD8y",
      },
      {
        title: "Nové centrum Rohlíku v Opatovicích",
        domain: "Systémy logistiky",
        url: "https://www.systemylogistiky.cz/2026/11/19/nove-centrum-rohliku-v-opatovicich-spojuje-distribuci-a-vychystavani/",
      },
    ],
  },
  {
    eventDate: "2026-11-11",
    title: "Ocenění značky",
    text: "Rohlík získal ocenění Nejdůvěryhodnější značka 2026 v kategorii e-shopů s potravinami. Ocenění vyjadřuje vnímání značky, ne hospodářský výsledek.",
    sources: [
      {
        title: "Nejdůvěryhodnější značky 2026",
        domain: "Organizátor ankety",
        url: "https://www.duveryhodneznacky.cz/nejduveryhodnejsi-znacky-2026/",
      },
      {
        title: "Rohlík získal ocenění Nejdůvěryhodnější značka 2026",
        domain: "ČTK / Rohlík",
        url: "https://www.ceskenoviny.cz/tiskove/zpravy/rohlik-ziskal-oceneni-nejduveryhodnejsi-znacka-2026-mezi-e-shopy-s-potravinami/2900142",
      },
    ],
  },
];
const messages: Record<string, string> = {
  invalid_key: "Tento API klíč model odmítl. Zkontroluj ho a zkus to znovu.",
  app_rate_limited: "Lens teď omezuje počet pokusů s tímto klíčem. Zkus to po uvedené době.",
  provider_rate_limited: "OpenAI právě omezuje počet požadavků pro tento účet. Zkus to později.",
  api_quota:
    "API účet OpenAI nemá dostupný kredit nebo narazil na limit útraty. Zkontroluj Billing a Limits na platform.openai.com; předplatné ChatGPT Plus API kredit nezahrnuje.",
  model_unavailable:
    "Zvolený model nebo webové vyhledávání není pro tento API projekt dostupné. Zkus jiný podporovaný model.",
  unavailable: "Novější zprávy se teď nepodařilo ověřit. Zůstává poslední dostupný přehled.",
};
export default function RohlikNews() {
  const [news, setNews] = useState<News | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [model, setModel] = useState("gpt-5.5");
  const [key, setKey] = useState("");
  const ownModel = useRef<HTMLDetailsElement>(null);
  const liveItems = Boolean(news?.items.length);
  const items = liveItems ? news!.items : snapshot;
  async function load(apiKey: string) {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/ai/rohlik-news", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ model: model.trim(), apiKey }),
        cache: "no-store",
      });
      const payload = await response.json();
      if (!response.ok) {
        const detail =
          payload.error === "app_rate_limited" && payload.retryAfter
            ? ` Přibližně za ${Math.ceil(payload.retryAfter / 60)} min.`
            : "";
        throw new Error((messages[payload.error] || messages.unavailable) + detail);
      }
      if (payload.items?.length) setNews(payload as News);
      else
        setError(
          "Nová rešerše nenašla další doložené události. Zůstává poslední dostupný přehled.",
        );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : messages.unavailable);
    } finally {
      setLoading(false);
    }
  }
  return (
    <section className={styles.section} aria-labelledby="rohlik-news-title">
      <div className={styles.sectionHeading}>
        <span className={styles.overline}>ROHLÍK V ČASE</span>
        <h2 id="rohlik-news-title">Poslední události</h2>
        <p>Datované zprávy doplňují výkazy. Nová AI rešerše je volitelná a nemění finanční data.</p>
      </div>
      <div className={styles.newsPanel}>
        <div className={styles.newsPanelTop}>
          <span>
            {liveItems ? "Nová rešerše · posledních 30 dní" : "Archivní výběr · 5. 11.–5. 12. 2026"}
          </span>
          <button
            type="button"
            onClick={() => {
              if (ownModel.current) ownModel.current.open = true;
              ownModel.current?.querySelector<HTMLInputElement>('input[type="password"]')?.focus();
            }}
          >
            Nová rešerše ↗
          </button>
        </div>
        <div aria-live="polite" aria-busy={loading}>
          {loading && <p className={styles.newsStatus}>Ověřuji novější zprávy…</p>}
          {error && (
            <p className={styles.newsStatus} role="status">
              {error}
            </p>
          )}
          {news && !liveItems && (
            <p className={styles.newsStatus}>
              Za posledních 30 dní se nepodařilo dohledat podstatnou datovanou událost se zdrojem.
              Zobrazuje se archivní výběr.
            </p>
          )}
          <div className={styles.newsList}>
            {items.map((item, index) => (
              <article key={`${item.eventDate}-${index}`} className={styles.newsItem}>
                <time dateTime={item.eventDate}>
                  {liveItems ? "Událost" : "Zveřejněno"}{" "}
                  {new Intl.DateTimeFormat("cs-CZ", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  }).format(new Date(`${item.eventDate}T12:00:00Z`))}
                </time>
                {item.title && <h3>{item.title}</h3>}
                <p>{item.text}</p>
                <div className={styles.newsSources}>
                  {item.sources.map((source) => (
                    <a
                      key={source.url}
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={source.title}
                    >
                      {source.domain} ↗
                    </a>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
        <p className={styles.newsFootnote}>
          {liveItems && news ? (
            <>
              Rešerše:{" "}
              {new Intl.DateTimeFormat("cs-CZ", { dateStyle: "medium" }).format(
                new Date(news.researchedAt),
              )}
              . Souhrn vytváří AI; fakta ověř v odkazovaných zdrojích.
            </>
          ) : (
            "Redakční výběr k 5. 12. 2026. Novější zprávy můžeš ověřit vlastním modelem."
          )}
        </p>
        <details ref={ownModel} className={styles.newsOwnModel}>
          <summary>Použít vlastní AI model</summary>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!key.trim()) return;
              const apiKey = key;
              setKey("");
              void load(apiKey);
            }}
          >
            <p>
              Model OpenAI s podporou webového vyhledávání. API vyžaduje samostatný placený kredit;
              ChatGPT Plus nestačí. Klíč se odešle jen pro tento požadavek a aplikace ho neukládá.
              Po odeslání se pole vymaže; pokud Chrome nabídne uložení klíče jako hesla, zvol
              „Nikdy“.
            </p>
            <label>
              Název modelu{" "}
              <input
                value={model}
                onChange={(event) => setModel(event.target.value)}
                required
                maxLength={80}
                autoComplete="off"
              />
            </label>
            <label>
              API klíč{" "}
              <input
                type="password"
                value={key}
                onChange={(event) => setKey(event.target.value)}
                required
                autoComplete="off"
              />
            </label>
            <button type="submit" disabled={loading}>
              Vygenerovat vlastním modelem
            </button>
          </form>
        </details>
      </div>
    </section>
  );
}
