import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/getDictionary";
import { RohlikResearch } from "./RohlikResearch";

export const metadata = {
  title: "Rohlik Group · hospodaření a financování",
  description:
    "Tržby, náklady, rozvaha, dluh a vlastnictví Rohlik Group v interaktivních grafech s doloženými zdroji.",
};

export default async function RohlikPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <RohlikResearch lang={lang} />;
}
