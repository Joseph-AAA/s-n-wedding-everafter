import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost, Pinyon_Script } from "next/font/google";
import "@/styles/globals.css";
import { coupleShortNames, wedding } from "@/data/wedding";
import { displayDate } from "@/lib/date";
import { MusicProvider } from "@/components/shared/MusicProvider";
import { SvgDefs } from "@/components/shared/SvgDefs";
import { PlaceholderNotice } from "@/components/shared/PlaceholderNotice";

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

const date = displayDate(wedding.event.date);

export const metadata: Metadata = {
  title: `${coupleShortNames} · Wedding Invitation`,
  description: `You are cordially invited to the wedding of ${coupleShortNames} — ${date.long}.`,
  openGraph: {
    title: `The Wedding of ${coupleShortNames}`,
    description: `${date.long} · ${wedding.studio.name}`,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#8d7189",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${pinyon.variable} ${jost.variable}`}>
      <body>
        <SvgDefs />
        <MusicProvider>{children}</MusicProvider>
        <PlaceholderNotice />
      </body>
    </html>
  );
}
