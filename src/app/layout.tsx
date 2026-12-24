import type { Metadata } from "next";
import "@/styles/globals.css";
import { appearanceInitScript } from "@/lib/appearance";
import Script from "next/script";

export const metadata: Metadata = {
  title: { default: "Lens", template: "%s · Lens" },
  description: "Portfolio intelligence that explains what changed and why.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="cs" data-theme="light" suppressHydrationWarning>
      <body>
        {children}
        <Script id="lens-appearance" strategy="beforeInteractive">
          {appearanceInitScript}
        </Script>
      </body>
    </html>
  );
}
