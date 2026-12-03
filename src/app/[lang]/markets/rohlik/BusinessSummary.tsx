import { rohlikFinancingContext as context } from "@/lib/finance/rohlik-research";
import styles from "./page.module.css";
export default function BusinessSummary() {
  return <section className={styles.section} aria-labelledby="business-summary-title">
    <div className={styles.sectionHeading}><span className={styles.overline}>04 / CO Z TOHO PLYNE</span><h2 id="business-summary-title">Výhoda vzniká v provozu.</h2><p>Rohlík propojuje obchod s potravinami, sklady a rozvoz. Jeho potenciální konkurenční výhoda je v tom, jak efektivně tyto části fungují společně.</p></div>
    <div className={styles.summaryLead}><h3>Růst je začátek. Rozhoduje ekonomika další objednávky.</h3><p>V potravinách nestačí zvětšovat obrat: čerstvé zboží vyžaduje správné zásoby, teplotu i včasné doručení. Každý nový trh potřebuje vybudovat provoz a zákaznickou základnu. Proto vedle tržeb sleduj marži, náklady na obsluhu a hotovost po investicích.</p><span>Interpretace Lens · podnikatelský model a rizika</span></div>
    <div className={styles.moatGrid}>
      <article><span>01 / HUSTOTA OBJEDNÁVEK</span><h3>Více zákazníků na jedné trase</h3><p>Vyšší hustota objednávek může rozložit náklady skladu a dopravy mezi více nákupů. Výhoda je lokální: úspěch v Praze se automaticky nepřenese do nového města.</p><small>Co sledovat: náklady na objednávku a ziskovost jednotlivých trhů. Interpretace Lens.</small></article>
      <article><span>02 / VLASTNÍ TECHNOLOGIE</span><h3>Sklad a rozvoz jako jeden systém</h3><p>Veloq spojuje vychystávání, zásoby a plánování tras. EIB financuje jeho rozvoj i nabídku dalším obchodníkům. Výhodou může být kombinace softwaru a provozní zkušenosti; samotná automatizace ale není nepřekonatelná bariéra.</p><small>Co sledovat: úspory v provozu a skutečné externí příjmy z technologie.</small><a href={context.eibSource} target="_blank" rel="noopener noreferrer">Podklad: EIB ↗</a></article>
      <article><span>03 / SORTIMENT A DŮVĚRA</span><h3>Důvod vracet se</h3><p>Rohlík propojuje běžný nákup s nabídkou lokálních producentů. EBRD tento model uvádí jako součást jeho strategie. Spolehlivost a výběr mohou podporovat opakované nákupy, zákazník však může snadno přejít ke konkurenci.</p><small>Co sledovat: opakované nákupy, reklamace a citlivost na cenu.</small><a href={context.ebrdSource} target="_blank" rel="noopener noreferrer">Podklad: EBRD ↗</a></article>
    </div>
    <div className={styles.summaryClosing}><strong>Moat je zatím hypotéza, kterou musí potvrzovat výsledky.</strong><p>Rychlý růst a vlastní technologie jsou slibné. Trvalou výhodu ukáže až schopnost udržet zákazníky a vytvářet hotovost po investicích, aniž by stejně rychle rostla potřeba dalšího financování.</p></div>
  </section>;
}
