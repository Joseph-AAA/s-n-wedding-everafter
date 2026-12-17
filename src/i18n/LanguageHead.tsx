import { detectLocale, languageCatalog, matchTable, preferenceKey, type SiteLanguageConfig } from "./config";

/**
 * Tiny <head> script that chooses the guest's language before first paint:
 * sets <html lang>, and — when it differs from the default the server
 * rendered — hides the page until <LanguageProvider> has rendered that
 * language (with a 1.5 s safety net so the page can never stay hidden).
 * Uses the same `detectLocale` as the provider, inlined from its source.
 */
export function LanguageHead({ config }: { config: SiteLanguageConfig }) {
  const langTags = Object.fromEntries(config.enabled.map((c) => [c, languageCatalog[c].htmlLang]));
  const script = `(function(){try{
var detect=${detectLocale.toString()};
var saved=null;try{saved=localStorage.getItem(${JSON.stringify(preferenceKey(config.siteId))})}catch(e){}
var nav=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language];
var l=detect(${JSON.stringify(config.enabled)},${JSON.stringify(config.defaultLocale)},${JSON.stringify(matchTable)},saved,nav,${config.followBrowser !== false});
var h=document.documentElement,tags=${JSON.stringify(langTags)};
h.lang=tags[l]||l;h.setAttribute("data-ea-lang",l);
if(l!==${JSON.stringify(config.defaultLocale)}){h.setAttribute("data-ea-i18n-pending",l);setTimeout(function(){h.removeAttribute("data-ea-i18n-pending")},1500)}
}catch(e){}})();`;
  return <script id="ea-language-boot" dangerouslySetInnerHTML={{ __html: script }} />;
}
