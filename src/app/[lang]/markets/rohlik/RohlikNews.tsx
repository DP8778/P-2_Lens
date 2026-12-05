"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./page.module.css";

type News = {
  researchedAt: string;
  from: string;
  items: {
    text: string;
    eventDate: string;
    sources: { title: string; url: string; domain: string }[];
  }[];
};
const messages: Record<string, string> = {
  no_key:
    "Automatické načítání nemá nastavený klíč aplikace. Pro jednorázovou rešerši vlož svůj klíč do formuláře níže a klikni na „Vygenerovat vlastním modelem“.",
  invalid_key: "Tento API klíč model odmítl. Zkontroluj ho a zkus to znovu.",
  app_rate_limited: "Lens teď omezuje počet pokusů s tímto klíčem. Zkus to po uvedené době.",
  provider_rate_limited: "OpenAI právě omezuje počet požadavků pro tento účet. Zkus to později.",
  api_quota:
    "API účet OpenAI nemá dostupný kredit nebo narazil na limit útraty. Zkontroluj Billing a Limits na platform.openai.com; samotné nastavení klíče na „neomezeno“ nestačí.",
  model_unavailable:
    "Zvolený model nebo webové vyhledávání není pro tento API projekt dostupné. Zkus jiný podporovaný model.",
  unavailable: "Zprávy se teď nepodařilo ověřit. Zkus načtení zopakovat.",
};
export default function RohlikNews() {
  const [news, setNews] = useState<News | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const [model, setModel] = useState("gpt-5.5");
  const [key, setKey] = useState("");
  const [serverKeyMissing, setServerKeyMissing] = useState(false);
  const first = useRef(false);
  const ownModel = useRef<HTMLDetailsElement>(null);
  const load = useCallback(async (own?: { model: string; apiKey: string }) => {
    setState("loading");
    setError("");
    try {
      const response = await fetch("/api/ai/rohlik-news", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(own || {}),
        cache: "no-store",
      });
      const payload = await response.json();
      if (!response.ok) {
        if (!own && payload.error === "no_key") {
          setServerKeyMissing(true);
          if (ownModel.current) ownModel.current.open = true;
        }
        const detail =
          payload.error === "app_rate_limited" && payload.retryAfter
            ? ` Přibližně za ${Math.ceil(payload.retryAfter / 60)} min.`
            : "";
        throw new Error((messages[payload.error] || messages.unavailable) + detail);
      }
      setNews(payload as News);
      setState("ready");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : messages.unavailable);
      setState("error");
    }
  }, []);
  useEffect(() => {
    if (first.current) return;
    first.current = true;
    void load();
  }, [load]);
  return (
    <section className={styles.section} aria-labelledby="rohlik-news-title">
      <div className={styles.sectionHeading}>
        <span className={styles.overline}>ROHLÍK V ČASE</span>
        <h2 id="rohlik-news-title">Poslední události</h2>
      </div>
      <div className={styles.newsPanel}>
        <div className={styles.newsPanelTop}>
          <span>Posledních 30 dní · souhrn s odkazy na zdroje</span>
          <button
            type="button"
            onClick={() => {
              if (serverKeyMissing) {
                if (ownModel.current) ownModel.current.open = true;
                ownModel.current?.querySelector<HTMLInputElement>('input[type="password"]')?.focus();
              } else void load();
            }}
            disabled={state === "loading"}
          >
            {serverKeyMissing ? "Použít vlastní model ↗" : "Obnovit ↗"}
          </button>
        </div>
        <div aria-live="polite" aria-busy={state === "loading"}>
          {state === "loading" && <p className={styles.newsStatus}>Ověřuji poslední zprávy…</p>}
          {state === "error" && <p className={styles.newsStatus}>{error}</p>}
          {state === "ready" &&
            news &&
            (news.items.length ? (
              <div className={styles.newsList}>
                {news.items.map((item, index) => (
                  <article key={`${item.eventDate}-${index}`} className={styles.newsItem}>
                    <time dateTime={item.eventDate}>
                      {new Intl.DateTimeFormat("cs-CZ", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }).format(new Date(`${item.eventDate}T12:00:00Z`))}
                    </time>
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
            ) : (
              <p className={styles.newsStatus}>
                Za posledních 30 dní se nepodařilo dohledat podstatnou datovanou událost se zdrojem.
                Starší zprávy sem nedoplňujeme.
              </p>
            ))}
        </div>
        {state === "ready" && news && (
          <p className={styles.newsFootnote}>
            Rešerše:{" "}
            {new Intl.DateTimeFormat("cs-CZ", { dateStyle: "medium" }).format(
              new Date(news.researchedAt),
            )}
            . Souhrn vytváří AI; fakta ověř v odkazovaných zdrojích.
          </p>
        )}
        <details ref={ownModel} className={styles.newsOwnModel}>
          <summary>Použít vlastní AI model</summary>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!key.trim()) return;
              const apiKey = key;
              setKey("");
              void load({ model: model.trim(), apiKey });
            }}
          >
            <p>
              Model OpenAI s podporou webového vyhledávání. Klíč se odešle jen pro tento požadavek;
              aplikace ho neukládá. Po odeslání se pole vymaže i při chybě; pro další pokus klíč
              vlož znovu. Pokud Chrome nabídne jeho uložení jako hesla, zvol „Nikdy“.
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
            <button type="submit" disabled={state === "loading"}>
              Vygenerovat vlastním modelem
            </button>
          </form>
        </details>
      </div>
    </section>
  );
}
