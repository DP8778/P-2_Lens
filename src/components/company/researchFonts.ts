import localFont from "next/font/local";

const geistSerif = localFont({
  src: "../../fonts/GeistSerif-Variable.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-rohlik-serif",
});

const clashDisplay = localFont({
  src: "../../fonts/ClashDisplay-Semibold.woff2",
  weight: "600",
  display: "swap",
  variable: "--font-rohlik-clash",
});
const clashRegular = localFont({
  src: "../../fonts/ClashDisplay-Regular.otf",
  weight: "400",
  display: "swap",
  variable: "--font-rohlik-clash-regular",
});
const geistSans = localFont({
  src: "../../fonts/Geist-Variable.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-rohlik-geist",
});

export const researchFontClassName = `${geistSerif.variable} ${clashDisplay.variable} ${clashRegular.variable} ${geistSans.variable}`;
