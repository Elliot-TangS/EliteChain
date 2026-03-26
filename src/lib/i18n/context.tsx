"use client";

import React, { createContext, useContext, useCallback, useState, useEffect } from "react";
import type { Locale, TranslationDict } from "./types";
import en from "./en";
import zh from "./zh";

const dictionaries: Record<Locale, TranslationDict> = { en, zh };

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue>({
  locale: "en",
  setLocale: () => {},
  t: (key) => key,
});

function getInitialLocale(): Locale {
  if (typeof window === "undefined") return "en";
  const cookie = document.cookie.split("; ").find((c) => c.startsWith("locale="));
  if (cookie) {
    const val = cookie.split("=")[1];
    if (val === "zh" || val === "en") return val;
  }
  const stored = localStorage.getItem("locale");
  if (stored === "zh" || stored === "en") return stored;
  return "en";
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setLocaleState(getInitialLocale());
    setMounted(true);
  }, []);

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem("locale", newLocale);
    document.cookie = `locale=${newLocale};path=/;max-age=${60 * 60 * 24 * 365}`;
    document.documentElement.lang = newLocale;
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const dict = dictionaries[locale];
      let text = dict[key] ?? dictionaries.en[key] ?? key;
      if (params) {
        for (const [k, v] of Object.entries(params)) {
          text = text.replace(`{${k}}`, String(v));
        }
      }
      return text;
    },
    [locale]
  );

  // Avoid hydration mismatch: render English on server, switch after mount
  const contextValue: I18nContextValue = {
    locale: mounted ? locale : "en",
    setLocale,
    t: mounted ? t : (key, params) => {
      let text = en[key] ?? key;
      if (params) {
        for (const [k, v] of Object.entries(params)) {
          text = text.replace(`{${k}}`, String(v));
        }
      }
      return text;
    },
  };

  return <I18nContext.Provider value={contextValue}>{children}</I18nContext.Provider>;
}

export function useT() {
  return useContext(I18nContext);
}
