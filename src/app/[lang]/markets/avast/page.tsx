import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/getDictionary";
import { AvastResearch } from "./AvastResearch";
export const metadata = {
  title: "Avast · historický profil 2021",
  description:
    "Tržby, náklady, rozvaha a dluh samostatného Avastu. Interaktivní výkazy s dohledatelnými zdroji.",
};
export default async function AvastPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <AvastResearch lang={lang} />;
}
