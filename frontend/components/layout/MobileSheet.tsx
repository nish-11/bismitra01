"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui";
import { WarliIllustration } from "@/components/ui";
import { PersonaSelector } from "@/components/common/PersonaSelector";
import { LanguageSelector, SupportedLanguageCode } from "@/components/common/LanguageSelector";

interface MobileSheetProps {
  isOpen: boolean;
  onClose: () => void;
  persona: "msme" | "consumer" | "student";
  onPersonaChange: (persona: "msme" | "consumer" | "student") => void;
  language: SupportedLanguageCode;
  onLanguageChange: (lang: SupportedLanguageCode) => void;
  className?: string;
}

export const MobileSheet = forwardRef<HTMLDivElement, MobileSheetProps>(
  ({ className, isOpen, onClose, persona, onPersonaChange, language, onLanguageChange, ...props }, ref) => {
    if (!isOpen) return null;

    return (
      <div
        ref={ref}
        className={cn(
          "lg:hidden fixed inset-0 z-50 flex items-end",
          className
        )}
        {...props}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/50"
          onClick={onClose}
          aria-hidden="true"
        />

        {/* Sheet */}
        <div
          className="relative w-full bg-card border-t border-border/50 rounded-t-[1.5rem] shadow-tactile-lg p-4 pb-safe max-h-[75vh] overflow-y-auto animate-slide-in"
          role="dialog"
          aria-modal="true"
          aria-label="सेटिंग्स"
        >
          {/* Handle */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-lg text-foreground">सेटिंग्स</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              aria-label="बंद करें"
            >
              <WarliIllustration scene="question" size="sm" color="indigo" style={{ transform: "rotate(45deg)" } as React.CSSProperties} />
            </Button>
          </div>

          <div className="space-y-6">
            {/* Persona Selector */}
            <div className="space-y-3">
              <h3 className="font-label text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                प्रयोक्ता प्रकार
              </h3>
              <PersonaSelector
                value={persona}
                onChange={onPersonaChange}
                variant="cards"
              />
            </div>

            {/* Language Selector */}
            <div className="space-y-3">
              <h3 className="font-label text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                भाषा
              </h3>
              <LanguageSelector
                value={language}
                onChange={onLanguageChange}
                variant="list"
                showEnglish={true}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }
);

MobileSheet.displayName = "MobileSheet";