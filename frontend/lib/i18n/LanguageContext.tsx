"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  SUPPORTED_LANGUAGES,
  SupportedLanguageCode,
  LanguageInfo,
  getLanguageInfo,
  isValidLanguageCode,
} from "./languages";
import { translations, enTranslations, TranslationKey } from "./translations";

const STORAGE_KEY = "bismitra_language";

interface LanguageContextValue {
  language: SupportedLanguageCode;
  setLanguage: (lang: SupportedLanguageCode) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  isRTL: boolean;
  languageInfo: LanguageInfo;
  supportedLanguages: readonly LanguageInfo[];
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<SupportedLanguageCode>("en");

  // Load saved language from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && isValidLanguageCode(saved)) {
        setLanguageState(saved);
      }
    } catch {
      // localStorage may be unavailable
    }
  }, []);

  // Update <html lang="..." dir="..."> whenever language changes
  useEffect(() => {
    const info = getLanguageInfo(language);
    if (typeof document !== "undefined") {
      document.documentElement.lang = info.code;
      document.documentElement.dir = info.rtl ? "rtl" : "ltr";
    }
  }, [language]);

  const setLanguage = useCallback((lang: SupportedLanguageCode) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>): string => {
      const langDict = translations[language] as Partial<Record<TranslationKey, string>> | undefined;
      let text = langDict?.[key] ?? enTranslations[key] ?? key;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          text = text.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
        }
      }
      return text;
    },
    [language]
  );

  const languageInfo = getLanguageInfo(language);

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        isRTL: languageInfo.rtl,
        languageInfo,
        supportedLanguages: SUPPORTED_LANGUAGES,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    // Graceful fallback if used outside provider
    return {
      language: "en",
      setLanguage: () => {},
      t: (key: TranslationKey) => enTranslations[key] ?? key,
      isRTL: false,
      languageInfo: SUPPORTED_LANGUAGES[0],
      supportedLanguages: SUPPORTED_LANGUAGES,
    };
  }
  return ctx;
}
