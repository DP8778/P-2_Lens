"use client";
import { useEffect, useState } from "react";
import styles from "./page.module.css";
const links = [["vykonnost", "Růst"], ["prehled", "Výsledovka"], ["dluh", "Bilance"], ["vlastnictvi", "Akcionáři"], ["archiv", "Výkazy"]] as const;
export default function SectionNav() {
  const [active, setActive] = useState("prehled");
  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
      .sort((a, b) => a.getBoundingClientRect().top + window.scrollY - (b.getBoundingClientRect().top + window.scrollY));
    const onScroll = () => {
      let current = "prehled";
      for (const section of sections) if (section.getBoundingClientRect().top < window.innerHeight * .42) current = section.id;
      setActive(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return <div className={styles.navSlot}><nav className={`${styles.toc} ${styles.tocSidebar}`} aria-label="Obsah stránky">{links.map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => { if (id === "archiv") { const disclosure = document.getElementById("archiv") as HTMLDetailsElement | null; if (disclosure) disclosure.open = true; } }} aria-current={active === id ? "location" : undefined}>{label}</a>)}</nav></div>;
}
