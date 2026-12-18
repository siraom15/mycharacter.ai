import type { Metadata } from "next";
import { Mitr } from "next/font/google";
import "../globals.css";
import { Toaster } from "@/components/ui/toaster";
import NextTopLoader from "nextjs-toploader";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { I18nProvider } from "@/components/i18n/i18n-provider";
import { LANGS } from "@/lib/i18n/config";
import { getMessages, getT, toLang, type LangParams } from "@/lib/i18n/server";

// Thai letters, rounded like Chillax (which has none). Chillax stays first in the font stack,
// so Latin text looks the same in both languages. Not preloaded: English pages never need it.
const mitr = Mitr({
  weight: ["400", "500", "600"],
  subsets: ["thai"],
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  variable: "--font-thai",
});

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export function generateMetadata({ params }: LangParams): Metadata {
  const t = getT(params.lang);
  return { title: t("meta.title"), description: t("meta.description") };
}

export default function RootLayout({ children, params }: LangParams & { children: React.ReactNode }) {
  const lang = toLang(params.lang);
  return (
    <html lang={lang} className={mitr.variable} suppressHydrationWarning>
      <head>
        {/* Chillax, Hum's one family, from Fontshare (display swap) */}
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=chillax@500,600&display=swap" />
      </head>
      <body>
        <NextTopLoader
          color="var(--color-accent-2)"
          initialPosition={0.08}
          crawlSpeed={200}
          height={3}
          crawl={true}
          showSpinner={false}
          easing="ease-out"
          speed={200}
          shadow={false}
        />
        <ThemeProvider>
          <I18nProvider lang={lang} dict={getMessages(lang)}>
            <main>{children}</main>
            <Toaster />
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
