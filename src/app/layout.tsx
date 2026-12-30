import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost, Noto_Serif_Myanmar, Pinyon_Script } from "next/font/google";
import "@/styles/globals.css";
import { coupleShortNames, siteUrl, wedding } from "@/data/wedding";
import { displayDate } from "@/lib/date";
import { MusicProvider } from "@/components/shared/MusicProvider";
import { SvgDefs } from "@/components/shared/SvgDefs";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";
import { ThemeHead } from "@/theme-engine";
import { ThemeProvider } from "@/theme-engine/client";
import { themePresets } from "@/theme/presets";
import { allowThemePreference, showFloatingThemeSwitcher, siteTheme } from "@/theme/site";
import { FloatingThemeSwitcher } from "@/components/theme/FloatingThemeSwitcher";
import { languageCatalog } from "@/i18n/config";
import { ArrivalHead } from "@/components/shared/ArrivalHead";
import { LanguageHead } from "@/i18n/LanguageHead";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { PagePhotosProvider } from "@/components/shared/PagePhotos";
import { getPagePhotos } from "@/lib/photos/data";
import { getPublishedTheme } from "@/lib/theme/data";
import { getSiteLanguages } from "@/lib/languages/data";

// Fonts are self-hosted by next/font at build time (no runtime requests to Google).
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});
const pinyon = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--font-pinyon", display: "swap" });
const jost = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-jost", display: "swap" });
// Burmese glyphs (the fonts above have none). Not preloaded: its unicode-range
// means browsers only download it when Burmese text is on the page.
const myanmar = Noto_Serif_Myanmar({ subsets: ["myanmar"], weight: ["400", "600"], variable: "--font-myanmar", display: "swap", preload: false });

const date = displayDate(wedding.event.date);

const { shareTitle, shareDescription, ogImage, ogImageVersion } = wedding.site;
const shareImage = {
  url: `${ogImage}?v=${ogImageVersion}`,
  width: 1200,
  height: 630,
  alt: `The Wedding of ${coupleShortNames} — ${date.long}`,
  type: "image/jpeg",
};

export const metadata: Metadata = {
  // Makes every relative metadata URL (e.g. the share image) absolute.
  metadataBase: new URL(siteUrl()),
  title: `${coupleShortNames} · Wedding Invitation`,
  description: shareDescription,
  alternates: { canonical: "/" },
  // The site has its own language switcher. Browser auto-translation (Chrome's
  // Google Translate) rewrites the text React manages, which breaks page
  // switching and mistranslates names and dates — so it is turned off.
  other: { google: "notranslate" },
  openGraph: {
    title: shareTitle,
    description: shareDescription,
    url: "/",
    siteName: wedding.studio.name,
    type: "website",
    locale: "en_US",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description: shareDescription,
    images: [shareImage.url],
  },
};

export const viewport: Viewport = {
  themeColor: "#8d7189",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // The couple's photos for fixed spots (couple photo, portraits, story). Cached; refreshed from the dashboard.
  const [pagePhotos, publishedTheme, languages] = await Promise.all([
    getPagePhotos(wedding.rsvp.weddingId),
    // The couple's published theme (dashboard → Theme), or the default in src/theme/site.ts.
    getPublishedTheme(siteTheme.siteId),
    // The couple's default language (dashboard → Language), or the one in src/i18n/config.ts.
    getSiteLanguages(wedding.rsvp.weddingId),
  ]);
  return (
    // suppressHydrationWarning: the theme and language boot scripts may set
    // CSS variables and lang on <html> before React hydrates (only <html>'s own attributes).
    <html
      lang={languageCatalog[languages.defaultLocale].htmlLang}
      data-scroll-behavior="smooth"
      translate="no"
      data-ea-theme={publishedTheme.themeId}
      className={`notranslate ${cormorant.variable} ${pinyon.variable} ${jost.variable} ${myanmar.variable}`}
      suppressHydrationWarning
    >
      <head>
        <ThemeHead siteId={siteTheme.siteId} presets={themePresets} published={publishedTheme} allowPreference={allowThemePreference} />
        <LanguageHead config={languages} />
        <ArrivalHead />
      </head>
      <body>
        <ThemeProvider siteId={siteTheme.siteId} presets={themePresets} published={publishedTheme} allowPreference={allowThemePreference}>
          <LanguageProvider config={languages}>
            <SvgDefs />
            <PagePhotosProvider photos={pagePhotos}>
              <MusicProvider>{children}</MusicProvider>
            </PagePhotosProvider>
            <PlaceholderNotice />
            {showFloatingThemeSwitcher && <FloatingThemeSwitcher />}
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
