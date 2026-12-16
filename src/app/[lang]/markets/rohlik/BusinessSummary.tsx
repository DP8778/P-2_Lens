import { rohlikFinancingContext as context } from "@/lib/finance/rohlik-research";
import styles from "./page.module.css";

const drivers = [
  {
    title: "Efektivnější rozvoz",
    benefit: "Více objednávek na jedné trase může snížit cenu doručení jednoho nákupu.",
    risk: "V nových městech se dostatek objednávek teprve buduje.",
    metric: "Distribuční náklady / tržby",
    href: "#tok-penez",
    link: "Náklady na distribuci ↑",
  },
  {
    title: "Technologie pro obchodníky",
    benefit: "Veloq nabízí skladové a rozvozové technologie i dalším obchodníkům.",
    risk: "Potenciál musí potvrdit skutečné úspory a příjmy od zákazníků.",
    metric: "Výnosy z Veloq a úspory ve skladech",
    href: context.eibSource,
    link: "Projekt Veloq · EIB ↗",
  },
  {
    title: "Pravidelní zákazníci",
    benefit: "Opakované nákupy mohou snížit potřebu získávat zákazníka pokaždé znovu.",
    risk: "Přejít ke konkurenci je snadné; záleží na ceně a kvalitě služby.",
    metric: "Opakované objednávky a náklady na získání zákazníka",
    href: context.ebrdSource,
    link: "Obchodní model · EBRD ↗",
  },
];

export default function BusinessSummary() {
  return (
    <section className={styles.section} aria-labelledby="business-summary-title">
      <div className={styles.sectionHeading}>
        <span className={styles.overline}>OBCHODNÍ MODEL · POHLED LENS</span>
        <h2 id="business-summary-title">Co může zlepšit hospodaření</h2>
      </div>
      <div className={styles.businessCards}>
        {drivers.map((driver) => (
          <article key={driver.title}>
            <h3>{driver.title}</h3>
            <p>{driver.benefit}</p>
            <div className={styles.businessRisk}>
              <span>Riziko</span>
              <p>{driver.risk}</p>
            </div>
            <div className={styles.businessMetric}>
              <span>Co sledovat</span>
              <strong>{driver.metric}</strong>
              <a
                href={driver.href}
                {...(driver.href.startsWith("https")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                {driver.link}
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
