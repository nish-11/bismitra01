"use client";

import { useState, useRef, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Button, InlineWarli, JaaliCorner } from "@/components/ui";
import { LanguageSelector, type SupportedLanguageCode } from "@/components/common/LanguageSelector";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export interface QuestionBoxProps {
  onSubmit: (question: string, language: SupportedLanguageCode) => void;
  initialLanguage?: SupportedLanguageCode;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export const QuestionBox = ({
  onSubmit,
  initialLanguage = "hi",
  placeholder = "अपना प्रश्न लिखें…",
  disabled,
  className,
}: QuestionBoxProps) => {
  const [question, setQuestion] = useState("");
  const { t } = useLanguage();
  const [language, setLanguage] = useState<SupportedLanguageCode>(initialLanguage);
  const [charCount, setCharCount] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const maxChars = 2000;

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setQuestion(value);
    setCharCount(value.length);
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (question.trim() && !disabled) {
        onSubmit(question.trim(), language);
        setQuestion("");
        setCharCount(0);
        textareaRef.current?.focus();
      }
    },
    [question, language, disabled, onSubmit]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey && !disabled) {
        e.preventDefault();
        handleSubmit(e);
      }
    },
    [disabled, handleSubmit]
  );

  return (
    <JaaliCorner position="all" size="sm" opacity={0.28} className={cn("max-w-3xl mx-auto", className)}>
      <form
        onSubmit={handleSubmit}
        className="question-box bahi-khata-box p-4 sm:p-6 md:p-7"
        noValidate
      >
        {/* Bahi-Khata Header Strip */}
        <div className="flex items-center justify-between pl-8 sm:pl-10 pb-2 mb-2 border-b border-kumkum/25">
          <span className="font-heading text-xs sm:text-sm font-semibold tracking-wide text-kumkum">
            {t("questionBox.header")}
          </span>
          <span className="font-label text-[11px] text-text-secondary">
            {t("brand.tagline")}
          </span>
        </div>

        <div className="relative">
          <textarea
            ref={textareaRef}
            value={question}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            rows={3}
            className="question-box-input bahi-khata-input resize-none"
            aria-label={t("assistant.inputAriaLabel")}
            aria-describedby="char-count"
          />
          {charCount > maxChars * 0.8 && (
            <div
              id="char-count"
              className="absolute bottom-2 right-2 font-label text-xs"
              style={{
                color: charCount > maxChars ? "var(--color-kumkum)" : "var(--color-muted-foreground)",
              } as React.CSSProperties}
              aria-live="polite"
            >
              {charCount}/{maxChars}
            </div>
          )}
        </div>

        <div className="question-box-footer flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 pl-8 sm:pl-10 border-t border-gold/30">
          <div className="question-box-language flex flex-wrap items-center gap-2">
            <span className="font-label text-xs font-medium text-text-secondary">भाषा:</span>
            <LanguageSelector
              value={language}
              onChange={setLanguage}
              variant="pills"
              showEnglish={true}
              disabled={disabled}
            />
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={disabled || !question.trim() || charCount > maxChars}
              className="min-w-[136px]"
            >
              <InlineWarli scene="search" size={20} color="white" />
              <span>{language === "en" ? "Ask" : "पूछें"}</span>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={disabled}
              onClick={() => {
                setQuestion("");
                setCharCount(0);
                textareaRef.current?.focus();
              }}
              aria-label="साफ़ करें"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Button>
          </div>
        </div>

        <p className="font-body text-xs text-text-secondary text-center mt-3 pl-6 sm:pl-8">
          उदाहरण: &quot;स्मार्ट सीलिंग फैन के लिए कौन सा IS मानक लागू होता है?&quot; या &quot;हॉलमार्किंग HUID कैसे सत्यापित करें?&quot;
        </p>
      </form>
    </JaaliCorner>
  );
};

QuestionBox.displayName = "QuestionBox";

/* Simple question input for inline use */
interface SimpleQuestionInputProps {
  onSubmit: (question: string) => void;
  placeholder?: string;
  className?: string;
}

export const SimpleQuestionInput = ({
  onSubmit,
  placeholder = "प्रश्न पूछें…",
  className,
}: SimpleQuestionInputProps) => {
  const [question, setQuestion] = useState("");
  const { t } = useLanguage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim()) {
      onSubmit(question.trim());
      setQuestion("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className={cn("flex gap-2", className)}>
      <input
        type="text"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder={placeholder}
        className="input flex-1"
        aria-label="प्रश्न दर्ज करें"
      />
      <Button type="submit" variant="primary" disabled={!question.trim()}>
        पूछें
      </Button>
    </form>
  );
};
