"use client";

import { forwardRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui";
import { SUPPORTED_LANGUAGES, type SupportedLanguageCode } from "@/lib/i18n/languages";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export { SUPPORTED_LANGUAGES, type SupportedLanguageCode };

export interface LanguageSelectorProps {
  value: SupportedLanguageCode;
  onChange: (lang: SupportedLanguageCode) => void;
  variant?: "pills" | "list" | "select" | "dropdown";
  showEnglish?: boolean;
  className?: string;
  disabled?: boolean;
}

export const LanguageSelector = forwardRef<HTMLDivElement, LanguageSelectorProps>(
  ({ className, value, onChange, variant = "pills", showEnglish = true, disabled, ...props }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const { language: ctxLang, setLanguage: ctxSetLang, t } = useLanguage();
    const activeValue = value ?? ctxLang;
    const languages = showEnglish ? SUPPORTED_LANGUAGES : SUPPORTED_LANGUAGES.filter((l) => l.code !== "en");
    const currentLang = languages.find((l) => l.code === activeValue) || languages[0];

    const handleSelect = (lang: SupportedLanguageCode) => {
      if (!disabled) {
        if (onChange) onChange(lang);
        else ctxSetLang(lang);
      }
    };

    if (variant === "select") {
      return (
        <div
          ref={ref}
          className={cn("w-full", className)}
          {...props}
        >
          <select
            value={value}
            onChange={(e) => handleSelect(e.target.value as SupportedLanguageCode)}
            disabled={disabled}
            className="select w-full"
            aria-label={t("nav.selectLanguage")}
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.native} {lang.code !== "en" && `(${lang.name})`}
              </option>
            ))}
          </select>
        </div>
      );
    }

    if (variant === "dropdown") {
      return (
        <div
          ref={ref}
          className={cn("relative inline-block", className)}
          {...props}
        >
          <Button
            variant="outline"
            onClick={() => setIsOpen(!isOpen)}
            disabled={disabled}
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            aria-label={t("nav.selectLanguage")}
            className="w-40 md:w-48 justify-between"
          >
            <span className="truncate">
              {currentLang.native}
            </span>
            <svg className="w-4 h-4 flex-shrink-0 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </Button>

          {isOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} aria-hidden="true" />
              <div
                className="fixed z-50 mt-1 w-40 md:w-48 bg-paper-white border border-border rounded-lg shadow-card overflow-hidden animate-fade-in"
                role="listbox"
                aria-label={t("nav.selectLanguage")}
              >
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    role="option"
                    aria-selected={value === lang.code}
                    onClick={() => { handleSelect(lang.code); setIsOpen(false); }}
                    disabled={disabled}
                    className={cn(
                      "w-full px-3 py-2 text-left font-body text-sm",
                      "transition-colors",
                      value === lang.code
                        ? "bg-turmeric-pale text-turmeric"
                        : "text-foreground hover:bg-turmeric-pale hover:text-turmeric",
                      lang.rtl && "text-right",
                      disabled && "opacity-50 cursor-not-allowed"
                    )}
                    style={{ fontFamily: lang.script === "Arab" ? "'Noto Nastaliq Urdu', var(--font-body)" : "var(--font-body)" } as React.CSSProperties}
                  >
                    <span className="font-body" style={{ fontFamily: lang.script === "Deva" ? "var(--font-body)" : lang.script === "Arab" ? "'Noto Nastaliq Urdu', var(--font-body)" : "var(--font-body)" } as React.CSSProperties}>
                      {lang.native}
                    </span>
                    {lang.code !== "en" && (
                      <span className="font-label text-xs text-muted-foreground ml-2">
                        ({lang.name})
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      );
    }

    if (variant === "list") {
      return (
        <div
          ref={ref}
          className={cn("space-y-2", className)}
          role="radiogroup"
          aria-label={t("nav.selectLanguage")}
          {...props}
        >
          {languages.map((lang) => {
            const isActive = value === lang.code;
            return (
              <button
                key={lang.code}
                role="radio"
                aria-checked={isActive}
                onClick={() => handleSelect(lang.code)}
                disabled={disabled}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2",
                  "font-body text-sm text-left",
                  "rounded-lg border-2 transition-all duration-200",
                  "min-h-[44px]",
                  isActive
                    ? "bg-turmeric-pale border-turmeric text-foreground"
                    : "bg-paper-white border-border hover:border-turmeric hover:bg-turmeric-pale/50",
                  lang.rtl && "text-right",
                  disabled && "opacity-50 cursor-not-allowed"
                )}
                style={{ fontFamily: lang.script === "Arab" ? "'Noto Nastaliq Urdu', var(--font-body)" : "var(--font-body)" } as React.CSSProperties}
              >
                <span className="font-body flex-1 truncate" style={{ fontFamily: lang.script === "Deva" ? "var(--font-body)" : lang.script === "Arab" ? "'Noto Nastaliq Urdu', var(--font-body)" : "var(--font-body)" } as React.CSSProperties}>
                  {lang.native}
                </span>
                {lang.code !== "en" && (
                  <span className="font-label text-xs text-muted-foreground whitespace-nowrap">
                    ({lang.name})
                  </span>
                )}
                {isActive && (
                  <svg className="w-5 h-5 text-turmeric flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      );
    }

    // Default: pills
    return (
      <div
        ref={ref}
        className={cn("language-pills flex flex-wrap gap-2", className)}
        role="radiogroup"
        aria-label={t("nav.selectLanguage")}
        {...props}
      >
        {languages.map((lang) => {
          const isActive = value === lang.code;
          return (
            <button
              key={lang.code}
              role="radio"
              aria-checked={isActive}
              onClick={() => handleSelect(lang.code)}
              disabled={disabled}
              className={cn(
                "language-pill inline-flex items-center gap-1.5 px-3 py-1.5 font-label text-sm font-medium",
                "rounded-full border-2 transition-all duration-200",
                "min-h-[44px] min-w-[44px]",
                isActive
                  ? "bg-turmeric border-turmeric text-white shadow-[0_2px_8px_rgba(232,163,23,0.3)]"
                  : "bg-paper-white border-border text-foreground hover:border-turmeric hover:text-turmeric hover:bg-turmeric-pale",
                lang.rtl && "text-right",
                disabled && "opacity-50 cursor-not-allowed"
              )}
              style={{ fontFamily: lang.script === "Arab" ? "'Noto Nastaliq Urdu', var(--font-body)" : "var(--font-body)" } as React.CSSProperties}
            >
              <span className="language-pill-native font-body" style={{ fontFamily: lang.script === "Deva" ? "var(--font-body)" : lang.script === "Arab" ? "'Noto Nastaliq Urdu', var(--font-body)" : "var(--font-body)" } as React.CSSProperties}>
                {lang.native}
              </span>
              {showEnglish && lang.code !== "en" && (
                <span className="language-pill-english font-label text-xs">
                  ({lang.name})
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }
);

LanguageSelector.displayName = "LanguageSelector";