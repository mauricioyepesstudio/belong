import { es } from "./es";

export type Locale = "en" | "es";
export const LOCALE_COOKIE = "belong_lang";

/** English text is the key; anything without a translation stays in English. */
export function translate(locale: Locale, text: string, vars?: Record<string, string | number>): string {
  let out = locale === "es" ? (es[text] ?? text) : text;
  for (const [key, value] of Object.entries(vars ?? {})) out = out.replaceAll(`{${key}}`, String(value));
  return out;
}

export function pickLocale(cookie: string | undefined, acceptLanguage: string | null): Locale {
  if (cookie === "en" || cookie === "es") return cookie;
  return acceptLanguage?.trim().toLowerCase().startsWith("es") ? "es" : "en";
}
