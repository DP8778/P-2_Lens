import Link from "next/link";
import styles from "./Research.module.css";
export default function CompanyLinks({
  lang,
  active,
}: {
  lang: string;
  active: "rohlik" | "avast";
}) {
  return (
    <div className={styles.companyLinks}>
      <Link href={`/${lang}/markets`}>Markets</Link>
      <span aria-hidden="true">/</span>
      <span>{active === "rohlik" ? "Rohlik Group" : "Avast"}</span>
      <Link
        className={styles.otherCompany}
        href={`/${lang}/markets/${active === "rohlik" ? "avast" : "rohlik"}`}
      >
        {active === "rohlik" ? "Další firma: Avast" : "Další firma: Rohlik Group"}
      </Link>
    </div>
  );
}
