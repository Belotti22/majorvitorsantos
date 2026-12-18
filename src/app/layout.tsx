import type { Metadata, Viewport } from "next";
import { Anton, Montserrat } from "next/font/google";
import { SITE } from "@/lib/content";
import "./globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", display: "swap" });

const isPilot = process.env.NEXT_PUBLIC_SITE_MODE !== "production";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Major Vitor Santos — Vereador de Santo André", template: "%s · Major Vitor Santos" },
  description: SITE.description,
  applicationName: "Portal Major Vitor Santos",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Major Vitor Santos — Vereador de Santo André",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Major Vitor Santos — Vereador de Santo André" }],
  },
  twitter: { card: "summary_large_image" },
  robots: isPilot ? { index: false, follow: false, googleBot: { index: false, follow: false } } : { index: true, follow: true },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#113B62", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${anton.variable} ${montserrat.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
