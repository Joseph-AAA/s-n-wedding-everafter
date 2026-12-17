/**
 * Renders the social sharing (Open Graph) image from the /og-image artboard:
 *   public/images/wedding-og.jpg  (1200 × 630)
 *
 * 1. Start the dev server:   npm run dev
 * 2. In another terminal:    npm run generate:og
 *
 * Uses your installed Chrome/Edge (set CHROME_PATH to override).
 * Re-run whenever names or the date change in src/data/wedding.ts, then bump
 * `site.ogImageVersion` so WhatsApp/Facebook fetch the new image.
 */
import { existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const base = process.env.OG_BASE_URL || "http://localhost:3000";
const out = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "images", "wedding-og.jpg");

const candidates = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].filter(Boolean);
const executablePath = candidates.find((p) => existsSync(p));
if (!executablePath) throw new Error("Chrome/Edge not found — set CHROME_PATH.");

const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--mute-audio"] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  // The share image's text is English, so draw the logo subtitle in English too,
  // whatever default language the couple has set for guests.
  await page.evaluateOnNewDocument(() => localStorage.setItem("everafter:language:sn-wedding", "en"));
  const res = await page.goto(`${base}/og-image`, { waitUntil: "networkidle0", timeout: 120000 });
  if (!res || !res.ok()) throw new Error(`Could not load ${base}/og-image (is "npm run dev" running?)`);
  await page.evaluate(async () => {
    await document.fonts.ready;
    // Hide development overlays so they don't appear in the image.
    document.querySelectorAll("nextjs-portal, [data-placeholder-notice], [data-theme-switcher]").forEach((el) => el.remove());
  });
  await new Promise((r) => setTimeout(r, 1200)); // let the lantern glow settle
  mkdirSync(dirname(out), { recursive: true });
  const el = await page.$("#og-artboard");
  await el.screenshot({ path: out, type: "jpeg", quality: 85 });
  console.log(`Wrote ${out} (${Math.round(statSync(out).size / 1024)} KB)`);
} finally {
  await browser.close();
}
