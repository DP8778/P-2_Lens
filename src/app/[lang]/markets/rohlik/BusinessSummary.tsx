import { rohlikFinancingContext as context } from "@/lib/finance/rohlik-research";
import styles from "./page.module.css";

const drivers = [
  {
    title: "Hustota rozvozu",
    opportunity: "Více objednávek na stejné trase může snížit náklady na doručení.",
    constraint: "Každý nový trh musí tuto hustotu teprve získat.",
    watch: "Distribuční náklady ve vztahu k tržbám.",
    href: "#tok-penez",
    link: "Zpět k nákladům",
  },
  {
    title: "Vlastní technologie",
    opportunity:
      "Veloq propojuje sklad a dopravu; může přinést úspory i příjmy od dalších obchodníků.",
    constraint: "Samotná technologie ještě nedokládá udržitelnou konkurenční výhodu.",
    watch: "Doložené úspory a výnosy z technologie.",
    href: context.eibSource,
    link: "EIB · Veloq ↗",
  },
  {
    title: "Opakované nákupy",
    opportunity: "Sortiment a spolehlivost mohou udržet zákazníky a jejich nákupní návyk.",
    constraint: "Přechod k jiné službě je snadný; loajalita není zaručená.",
    watch: "Opakované objednávky a náklady na získání zákazníka, pokud je firma zveřejní.",
    href: context.ebrdSource,
    link: "EBRD · obchodní model ↗",
  },
];
export default function BusinessSummary() {
  return (
    <section className={styles.section} aria-labelledby="business-summary-title">
      <div className={styles.sectionHeading}>
        <span className={styles.overline}>SHRNUTÍ · INTERPRETACE LENS</span>
        <h2 id="business-summary-title">Obchodní model a jeho limity</h2>
        <p>Potenciální výhoda, její podmínka a ukazatel, který ji může potvrdit.</p>
      </div>
      <div className={styles.businessMatrix}>
        <div className={styles.businessLabels} aria-hidden="true">
          <span>ZDROJ VÝHODY</span>
          <span>PŘÍLEŽITOST</span>
          <span>LIMIT A CO SLEDOVAT</span>
        </div>
        {drivers.map((driver) => (
          <article key={driver.title}>
            <h3>{driver.title}</h3>
            <p>
              <span className={styles.mobileLabel}>Příležitost</span>
              {driver.opportunity}
            </p>
            <div>
              <p>
                <span className={styles.mobileLabel}>Limit</span>
                {driver.constraint}
              </p>
              <details>
                <summary>Co sledovat</summary>
                <p>{driver.watch}</p>
                <a
                  href={driver.href}
                  {...(driver.href.startsWith("https")
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                >
                  {driver.link}
                </a>
              </details>
            </div>
          </article>
        ))}
      </div>
      <p className={styles.businessConclusion}>
        <strong>Růst sám o sobě nestačí.</strong> Rozhodující bude hotovost po investicích. Kladná
        upravená EBITDA ještě neznamená finanční soběstačnost.
      </p>
    </section>
  );
}
