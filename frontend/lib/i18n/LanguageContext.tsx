"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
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
  const pathname = usePathname();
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

  // Translate all visible UI text nodes across all sections when language !== "en"
  useEffect(() => {
    if (typeof document === "undefined") return;
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";
    const cacheKey = `bismitra_dom_i18n_${language}`;
    let cache: Record<string, string> = {};
    try {
      cache = JSON.parse(localStorage.getItem(cacheKey) || "{}");
    } catch {
      cache = {};
    }

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes: { node: Text; orig: string }[] = [];
    let current = walker.nextNode();
    while (current) {
      const textNode = current as Text;
      const parentTag = textNode.parentElement?.tagName;
      if (parentTag && !["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE"].includes(parentTag)) {
        const stored = (textNode as any).__bismitraOrig ?? textNode.nodeValue ?? "";
        if (!(textNode as any).__bismitraOrig && stored.trim().length > 1) {
          (textNode as any).__bismitraOrig = stored;
        }
        const orig = (textNode as any).__bismitraOrig;
        if (orig && orig.trim().length > 1 && /[a-zA-Z]/.test(orig)) {
          nodes.push({ node: textNode, orig });
        }
      }
      current = walker.nextNode();
    }

    if (language === "en") {
      for (const { node, orig } of nodes) {
        if (node.nodeValue !== orig) node.nodeValue = orig;
      }
      return;
    }

    let cancelled = false;
    const translateAll = async () => {
      const missing = Array.from(new Set(nodes.map((n) => n.orig.trim()).filter((t) => !cache[t])));
      const BATCH_SIZE = 10;
      for (let i = 0; i < missing.length; i += BATCH_SIZE) {
        if (cancelled) return;
        const batch = missing.slice(i, i + BATCH_SIZE);
        await Promise.all(
          batch.map(async (text) => {
            try {
              const res = await fetch(`${API_BASE}/api/voice/translate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text, source_language: "en", target_language: language }),
              });
              if (res.ok) {
                const data = await res.json();
                if (data.translated_text) {
                  cache[text] = data.translated_text;
                }
              }
            } catch {
              // ignore network errors
            }
          })
        );
      }
      if (cancelled) return;
      try {
        localStorage.setItem(cacheKey, JSON.stringify(cache));
      } catch {
        // ignore
      }
      for (const { node, orig } of nodes) {
        const translated = cache[orig.trim()];
        if (translated) {
          node.nodeValue = orig.replace(orig.trim(), translated);
        }
      }
    };

    const timer = setTimeout(translateAll, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [language, pathname]);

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
