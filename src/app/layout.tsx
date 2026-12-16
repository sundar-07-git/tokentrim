import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { siteUrl } from "@/lib/email";
import "./globals.css";

// Self-hosted variable fonts (SIL Open Font License, see src/fonts/LICENSE-*.txt): no third-party request at runtime.
const display = localFont({
  src: "../fonts/bricolage-grotesque-latin-wght-normal.woff2",
  variable: "--font-display",
  display: "swap",
  weight: "200 800",
});
const body = localFont({
  src: "../fonts/dm-sans-latin-wght-normal.woff2",
  variable: "--font-body",
  display: "swap",
  weight: "100 1000",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "Tokentrim: trim your LLM bill", template: "%s | Tokentrim" },
  description:
    "Free tool: describe your LLM workload and see the cheaper model, prompt caching, batch and routing moves that would cut your API bill, priced from each provider's official page.",
  openGraph: { type: "website", siteName: "Tokentrim" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#ffe6d2", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 btn">
          Skip to content
        </a>
        <header className="theme-warm">
          <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
            <Link href="/" className="display text-2xl" aria-label="Tokentrim home">
              token<span className="marker">trim</span>
            </Link>
            <Link href="/methodology" className="font-bold underline decoration-2 underline-offset-4">
              Methodology
            </Link>
          </nav>
        </header>
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
