"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext } from "react";
import { LOCALE_COOKIE, translate, type Locale } from "@/lib/i18n";

const LocaleContext = createContext<Locale>("en");

export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useT() {
  const locale = useContext(LocaleContext);
  return useCallback(
    (text: string, vars?: Record<string, string | number>) => translate(locale, text, vars),
    [locale]
  );
}

function saveLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

export function LanguageSwitch({ className = "" }: { className?: string }) {
  const locale = useContext(LocaleContext);
  const router = useRouter();

  function choose(next: Locale) {
    saveLocale(next);
    router.refresh();
  }

  return (
    <div role="group" aria-label="Language / Idioma" className={`inline-flex items-center gap-1 text-xs font-medium ${className}`}>
      {(["es", "en"] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => choose(code)}
          aria-pressed={locale === code}
          className={`min-h-9 min-w-9 rounded-lg uppercase ${locale === code ? "bg-brand text-white" : "text-fg-muted hover:text-fg-primary"}`}
        >
          {code}
        </button>
      ))}
    </div>
  );
}
