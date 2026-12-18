"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { LanguageCode, translations, TranslationDict } from "@/lib/i18n/translations";

const STORAGE_KEY = "sellora_language";

interface LanguageContextValue {
  lang: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  t: TranslationDict;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLanguage: () => {},
  t: translations.en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<LanguageCode>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as LanguageCode | null;
      if (saved === "en" || saved === "hi" || saved === "te") {
        setLang(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLanguage = useCallback((code: LanguageCode) => {
    setLang(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
      document.documentElement.lang = code;
    } catch {
      // ignore storage errors
    }
  }, []);

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLanguage,
        t: translations[lang] as TranslationDict,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
