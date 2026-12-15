import { languageCatalog, SOURCE_LOCALE, type LocaleCode } from "./config";
import { dictionaries, type Messages } from "./translations";

/* ── Key types: dotted paths into the English dictionary ──────────────────── */

type Join<P extends string, K extends string> = P extends "" ? K : `${P}.${K}`;

/** Paths to string values, e.g. "rsvp.errors.nameRequired". */
type StringPaths<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? Join<P, K> : T[K] extends readonly unknown[] ? never : StringPaths<T[K], Join<P, K>>;
}[keyof T & string];

/** Paths to string lists, e.g. "invitation.message". */
type ListPaths<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends readonly string[] ? Join<P, K> : T[K] extends string ? never : ListPaths<T[K], Join<P, K>>;
}[keyof T & string];

type Leaf = StringPaths<Messages>;
/** "gallery.photoCount" for keys stored as gallery.photoCount_one / _other. */
type PluralBase = Leaf extends infer L ? (L extends `${infer B}_other` ? B : never) : never;

export type TKey = Leaf | PluralBase;
export type TListKey = ListPaths<Messages>;
export type TValues = Record<string, string | number>;

/* ── Lookup ───────────────────────────────────────────────────────────────── */

function lookup(locale: LocaleCode, path: string): unknown {
  let node: unknown = dictionaries[locale];
  for (const part of path.split(".")) {
    if (node == null || typeof node !== "object") return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return node;
}

/** The value in the guest's language, else English. Empty strings are valid translations. */
function resolve(locale: LocaleCode, path: string): unknown {
  const own = lookup(locale, path);
  return own !== undefined ? own : lookup(SOURCE_LOCALE, path);
}

const interpolate = (text: string, values?: TValues) =>
  values ? text.replace(/\{(\w+)\}/g, (m, name: string) => (name in values ? String(values[name]) : m)) : text;

const pluralRules = new Map<LocaleCode, Intl.PluralRules>();
function pluralCategory(locale: LocaleCode, count: number) {
  let rules = pluralRules.get(locale);
  if (!rules) pluralRules.set(locale, (rules = new Intl.PluralRules(languageCatalog[locale].htmlLang)));
  return rules.select(count);
}

function warnMissing(locale: LocaleCode, key: string) {
  if (process.env.NODE_ENV !== "production") console.warn(`[i18n] Missing translation "${key}" (${locale})`);
}

/**
 * Translates `key`. Pass `{ count }` for plural keys (key_one / key_other).
 * A key missing everywhere returns "" in production — never the raw key.
 */
export function translate(locale: LocaleCode, key: TKey, values?: TValues): string {
  let value: unknown;
  if (values && typeof values.count === "number") {
    value = resolve(locale, `${key}_${pluralCategory(locale, values.count)}`) ?? resolve(locale, `${key}_other`);
  }
  if (value === undefined) value = resolve(locale, key);
  if (typeof value !== "string") {
    warnMissing(locale, key);
    return "";
  }
  return interpolate(value, values);
}

/** Translates a list of lines (e.g. a multi-line message). */
export function translateList(locale: LocaleCode, key: TListKey, values?: TValues): string[] {
  const value = resolve(locale, key);
  if (!Array.isArray(value)) {
    warnMissing(locale, key);
    return [];
  }
  return value.map((line) => interpolate(String(line), values));
}

/**
 * Couple-supplied content (parents' names, stories…) may be one string for
 * every language, or one per language: { en: "…", my: "…" }.
 */
export type Localizable<T = string> = T | Partial<Record<LocaleCode, T>>;

export function localize<T extends string | readonly string[]>(value: Localizable<T>, locale: LocaleCode): T | undefined {
  if (typeof value === "string" || Array.isArray(value)) return value as T;
  const map = value as Partial<Record<LocaleCode, T>>;
  return map[locale] ?? map[SOURCE_LOCALE];
}
