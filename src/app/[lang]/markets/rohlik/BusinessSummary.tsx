import { rohlikFinancingContext as context } from "@/lib/finance/rohlik-research";
import styles from "./page.module.css";
export default function BusinessSummary() {
  return (
    <section className={styles.section} aria-labelledby="business-summary-title">
      <div className={styles.sectionHeading}>
        <span className={styles.overline}>SHRNUTÍ · INTERPRETACE LENS</span>
        <h2 id="business-summary-title">Obchodní model a jeho limity</h2>
      </div>
      <div className={styles.moatGrid}>
        <article>
          <h3>Hustota rozvozu</h3>
          <p>
            Více objednávek na stejné trase může snížit náklady. Každý nový trh ale musí tuto
            hustotu teprve získat.
          </p>
        </article>
        <article>
          <h3>Vlastní technologie</h3>
          <p>
            Veloq propojuje sklad a dopravu. Výhodu musí potvrdit úspory a příjmy od dalších
            obchodníků.
          </p>
          <a href={context.eibSource} target="_blank" rel="noopener noreferrer">
            EIB · Veloq ↗
          </a>
        </article>
        <article>
          <h3>Opakované nákupy</h3>
          <p>
            Sortiment a spolehlivost mohou udržet zákazníky. Přechod ke konkurenci je ale snadný.
          </p>
          <a href={context.ebrdSource} target="_blank" rel="noopener noreferrer">
            EBRD · obchodní model ↗
          </a>
        </article>
      </div>
      <p className={styles.prose}>
        Rozhodující bude hotovost po investicích. Samotný růst tržeb ani kladná upravená EBITDA
        ještě neznamenají finanční soběstačnost.
      </p>
    </section>
  );
}
