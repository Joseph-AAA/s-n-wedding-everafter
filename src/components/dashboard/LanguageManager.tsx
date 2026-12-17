"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveLanguages } from "@/app/dashboard/actions";
import { languageCatalog, type LocaleCode } from "@/i18n/config";
import { useLanguage } from "@/i18n/useLanguage";

/**
 * The couple chooses the language first-time guests see, and whether a
 * guest's phone language comes first. Guests can still switch at any time.
 */
export function LanguageManager({ enabled, defaultLocale, followBrowser }: { enabled: LocaleCode[]; defaultLocale: LocaleCode; followBrowser: boolean }) {
  const { t } = useLanguage();
  const router = useRouter();
  const [saved, setSaved] = useState({ defaultLocale, followBrowser });
  const [choice, setChoice] = useState(defaultLocale);
  const [follow, setFollow] = useState(followBrowser);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const changed = choice !== saved.defaultLocale || follow !== saved.followBrowser;

  function save() {
    setMessage(null);
    startTransition(async () => {
      try {
        await saveLanguages(choice, follow);
        setSaved({ defaultLocale: choice, followBrowser: follow });
        router.refresh();
        const language = languageCatalog[choice].nativeName;
        setMessage({ tone: "ok", text: t(follow ? "dashboard.language.savedFollow" : "dashboard.language.saved", { language }) });
      } catch {
        setMessage({ tone: "error", text: t("dashboard.language.saveError") });
      }
    });
  }

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl font-semibold">{t("dashboard.language.title")}</h1>
      <p className="text-sm text-cocoa-soft">{t("dashboard.language.intro")}</p>

      <section aria-labelledby="default-language" className="dash-card mt-5 p-5">
        <h2 id="default-language" className="font-display text-xl font-semibold">
          {t("dashboard.language.defaultHeading")}
        </h2>
        <p className="mb-4 text-sm text-cocoa-soft">{t("dashboard.language.defaultHint")}</p>
        <div role="radiogroup" aria-labelledby="default-language" className="grid gap-2 sm:grid-cols-2">
          {enabled.map((code) => {
            const lang = languageCatalog[code];
            const selected = code === choice;
            return (
              <label
                key={code}
                className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-colors ${
                  selected ? "border-gold-deep bg-gold-light/30" : "border-line/30 bg-white hover:bg-cream/60"
                }`}
              >
                <input type="radio" name="default-language" value={code} checked={selected} onChange={() => setChoice(code)} className="h-4 w-4 accent-[var(--ea-primary-600,#a97c3c)]" />
                <span className="min-w-0">
                  <span lang={lang.htmlLang} className={`block font-display text-lg leading-snug ${selected ? "font-semibold" : ""}`}>
                    {lang.nativeName}
                  </span>
                  {lang.englishName !== lang.nativeName && (
                    <span lang="en" className="block text-xs text-cocoa-soft">
                      {lang.englishName}
                    </span>
                  )}
                </span>
              </label>
            );
          })}
        </div>

        <label className="mt-5 flex cursor-pointer items-start gap-3">
          <input type="checkbox" checked={follow} onChange={(e) => setFollow(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[var(--ea-primary-600,#a97c3c)]" />
          <span>
            <span className="block text-sm font-medium">{t("dashboard.language.followBrowser")}</span>
            <span className="block text-xs leading-snug text-cocoa-soft">{t("dashboard.language.followHint")}</span>
          </span>
        </label>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" onClick={save} disabled={pending || !changed} className="dash-btn dash-btn-primary">
            {pending ? t("dashboard.language.saving") : t("dashboard.language.save")}
          </button>
          <p className="min-w-0 flex-1 text-xs text-cocoa-soft">{t("dashboard.language.note")}</p>
        </div>
        {message && (
          <p role="status" className={`mt-3 rounded-xl px-3 py-2 text-sm ${message.tone === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"}`}>
            {message.text}
          </p>
        )}
      </section>

      <section aria-labelledby="dashboard-language" className="dash-card mt-5 p-5">
        <h2 id="dashboard-language" className="font-display text-xl font-semibold">
          {t("dashboard.language.dashboardHeading")}
        </h2>
        <p className="mt-1 text-sm text-cocoa-soft">{t("dashboard.language.dashboardHint")}</p>
      </section>
    </div>
  );
}
