"use client";
import { useState } from "react";
import { rohlikMaturities2025 as buckets, rohlikAudited, rohlikFinancingContext as context } from "@/lib/finance/rohlik-research";
import styles from "./page.module.css";
const n = (v: number) => v.toLocaleString("cs-CZ", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
export default function DebtMaturity() {
  const [includeTrade, setIncludeTrade] = useState(false);
  const latest = rohlikAudited[1];
  const gross = latest.borrowings + latest.leases;
  const dueYear = buckets.slice(0, 2).reduce((sum, b) => sum + b.loans + b.leases, 0);
  const max = Math.max(...buckets.map(b => b.loans + b.leases + b.payables));
  return <div className={styles.debtDeepDive}>
    <div className={styles.debtFacts}><article><span>Leasingy ve finančním dluhu</span><strong>{n(latest.leases / gross * 100)} %</strong><p>Významnou část závazků tvoří leasingy, nikoli jen půjčky.</p></article><article><span>Půjčky a leasingy do jednoho roku</span><strong>{n(dueYear)} mil. EUR</strong><p>Splatnosti podle auditu k 30. 4. 2025. Dnešní splatnosti mohou být jiné.</p></article><article><span>Hotovost ke stejnému datu</span><strong>{n(latest.cash)} mil. EUR</strong><p>Hotovost zároveň financuje provoz. Sama o sobě nedokazuje schopnost splácet.</p></article></div>
    <figure className={styles.figure}><div className={styles.figureTop}><div><span className={styles.overline}>SPLATNOSTI / 30. 4. 2025</span><h3>Kdy závazky dospívají?</h3></div><div className={styles.switcher} role="group" aria-label="Rozsah závazků"><button type="button" aria-pressed={!includeTrade} onClick={() => setIncludeTrade(false)}>Půjčky a leasingy</button><button type="button" aria-pressed={includeTrade} onClick={() => setIncludeTrade(true)}>I obchodní závazky</button></div></div>
    <div className={styles.maturityRows}>{buckets.map(b => <div key={b.label} className={styles.maturityRow}><span>{b.label}</span><div className={styles.maturityTrack} aria-hidden="true"><i style={{width:`${b.loans / max * 100}%`,background:"#386dba"}}/><i style={{width:`${b.leases / max * 100}%`,background:"#8ab2bd"}}/>{includeTrade && <i style={{width:`${b.payables / max * 100}%`,background:"#c2af8a"}}/>}</div><strong>{n(b.loans + b.leases + (includeTrade ? b.payables : 0))} mil.</strong><small>Půjčky {n(b.loans)} · leasingy {n(b.leases)}{includeTrade ? ` · obchodní a ostatní ${n(b.payables)}` : ""}</small></div>)}</div>
    <figcaption className={styles.caption}><span>Částky podle tabulky splatností v auditu, nikoli prognóza plateb včetně budoucích úroků. Obchodní a ostatní závazky jsou samostatná kategorie mimo finanční dluh.</span><a className={styles.sourceLink} href={context.maturitySource} target="_blank" rel="noopener noreferrer">Audit · splatnosti ↗</a></figcaption></figure>
    <aside className={styles.contextNote}><h3>Nové financování má konkrétní účel</h3><p>EIB v červnu 2026 oznámila dalších {context.eibCommitment2026} mil. EUR pro rozvoj platformy Veloq. Jde o úvěrové financování; oznámený závazek banky není automaticky již vyčerpaný dluh, proto ho k výše uvedeným částkám nepřičítáme.</p><a className={styles.sourceLink} href={context.eibSource} target="_blank" rel="noopener noreferrer">EIB · 2. 6. 2026 ↗</a></aside>
  </div>;
}
