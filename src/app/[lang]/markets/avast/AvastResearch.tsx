import { researchFontClassName } from "@/components/company/researchFonts";
import surface from "@/components/company/ResearchSurface.module.css";
import CompanyLinks from "@/components/company/CompanyLinks";
import RevenueHistory from "@/components/company/RevenueHistory";
import { avastResearch as research } from "@/lib/finance/avast-research";
import AvastFinancialOverview from "./AvastFinancialOverview";
import AvastBalanceSheet from "./AvastBalanceSheet";
import styles from "../rohlik/page.module.css";
import own from "./avast.module.css";
export function AvastResearch({ lang }: { lang: string }) {
  return (
    <main
      data-company="avast"
      data-research-style="editorial"
      className={`${styles.page} ${researchFontClassName}`}
    >
      <CompanyLinks lang={lang} active="avast" />
      <AvastFinancialOverview />
      <section className={styles.section} aria-labelledby="avast-growth">
        <div className={styles.sectionHeading}>
          <h2 id="avast-growth">Růst a geografický mix</h2>
        </div>
        <RevenueHistory
          title="Vývoj tržeb"
          compactExplorer
          darkDetail
          currency="USD"
          period="Kalendářní rok"
          defaultYear={2021}
          points={research.geography.map((p) => ({
            year: p.year,
            total: p.revenue,
            evidence: "Audit IFRS",
            regions: [
              { label: "USA", amount: p.USA },
              { label: "Velká Británie", amount: p.UK },
              { label: "Francie", amount: p.France },
              { label: "Německo", amount: p.Germany },
              { label: "Ostatní", amount: p.other },
            ],
          }))}
          note="Členění podle sídla zákazníka. V roce 2020 se součet zaokrouhlených regionů liší od celku o 0,1 mil. USD. Jde o historické výsledky samostatného Avastu."
          sources={[
            { href: research.sources.fy2021, label: "Výkazy 2020–2021" },
            { href: research.sources.fy2020, label: "Výkaz 2019" },
          ]}
        />
      </section>
      <section className={styles.section} aria-labelledby="avast-debt">
        <div className={styles.sectionHeading}>
          <h2 id="avast-debt">Rozvaha a dluh</h2>
        </div>
        <AvastBalanceSheet />
      </section>
      <section className={styles.section} aria-labelledby="avast-ownership">
        <div className={styles.sectionHeading}>
          <h2 id="avast-ownership">Ze samostatné firmy do skupiny Gen</h2>
        </div>
        <div className={own.timeline}>
          <article>
            <span>2021</span>
            <h3>Samostatný Avast plc</h3>
            <p>Výsledky zobrazené na této stránce patří samostatné konsolidované skupině Avast.</p>
          </article>
          <article>
            <span>12. září 2022</span>
            <h3>Dokončení převzetí</h3>
            <p>
              NortonLifeLock dokončil akvizici. Obchodování s akciemi Avast bylo pozastaveno a 13.
              září ukončeno na londýnské burze.
            </p>
          </article>
          <article className={surface.solid}>
            <span>Dnes</span>
            <h3>Značka Gen Digital</h3>
            <p>
              Avast je součástí skupiny Gen. Její dnešní hospodaření nelze zaměnit s čísly
              samostatného Avastu z roku 2021.
            </p>
          </article>
        </div>
        <div className={styles.caption}>
          <span>Historická akcionářská struktura by nepopisovala dnešní vlastnictví.</span>
          <span>
            <a
              className={styles.sourceLink}
              href={research.sources.acquisition}
              target="_blank"
              rel="noopener noreferrer"
            >
              Oznámení transakce
            </a>
            <a
              className={styles.sourceLink}
              href={research.sources.currentOwner}
              target="_blank"
              rel="noopener noreferrer"
            >
              Avast ve skupině Gen
            </a>
          </span>
        </div>
      </section>
      <section className={styles.section} aria-labelledby="avast-summary">
        <div className={styles.sectionHeading}>
          <h2 id="avast-summary">Obchodní model a jeho limity</h2>
        </div>
        <div className={styles.moatGrid}>
          <article>
            <h3>Opakované předplatné</h3>
            <p>
              Obnovení služby vytváří opakované tržby. Předplacené částky zvyšují hotovost dříve,
              než se promítnou do výnosů.
            </p>
          </article>
          <article>
            <h3>Distribuce a značka</h3>
            <p>
              Bezplatné produkty a partnerské kanály usnadňují získávání uživatelů. Výhodu musí
              potvrdit přechod k placeným službám a jejich obnovování.
            </p>
          </article>
          <article>
            <h3>Vývoj a důvěra</h3>
            <p>
              Bezpečnost vyžaduje průběžný vývoj. Vysoká hrubá marže neznamená nulové náklady na
              ochranu zákazníků ani automaticky trvalou výhodu.
            </p>
          </article>
        </div>
        <p className={styles.prose}>
          Zisk roku 2021 zvýšil i jednorázový prodej části firmy. Pro posouzení provozu je proto
          užitečné sledovat také provozní výsledek.
        </p>
      </section>
      <details className={styles.dataDisclosure}>
        <summary>
          Data a zdroje <span>Rozsah, definice a auditované výkazy</span>
        </summary>
        <p className={styles.prose}>
          Avast plc, konsolidované IFRS, miliony USD. Rok 2021 je poslední celý kalendářní rok před
          převzetím. Provozní a čisté výsledky jsou účetní, nikoliv upravené EBITDA. Goodwill
          nepředstavuje hotovost. Dluh používá účetní hodnotu půjček včetně leasingů.
        </p>
        <div className={styles.archive}>
          {[
            { name: "Výsledky 2021 a srovnání 2020", href: research.sources.fy2021 },
            {
              name: "Auditované výsledky 2019 v transakční dokumentaci",
              href: research.sources.fy2020,
            },
            { name: "Obchodní model a komentář vedení", href: research.sources.businessModel },
          ].map((s) => (
            <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer">
              <strong>{s.name}</strong>
            </a>
          ))}
        </div>
      </details>
      <footer className={styles.footer}>
        <strong>Stav rešerše · 3. 12. 2026</strong>
        <p>
          Historický profil Avastu. Výkazy 2019–2021, vlastnictví po dokončení akvizice v roce 2022.
        </p>
      </footer>
    </main>
  );
}
