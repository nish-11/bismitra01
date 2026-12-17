"use client";

import { forwardRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui";
import { WarliIllustration, InlineWarli } from "@/components/ui";

const DISCLAIMER_TEXT = {
  short: "BIS-mitra एक AI सहायक है, प्राधिकरण नहीं। आधिकारिक निर्णयों के लिए bis.gov.in पर जाएँ।",
  full: [
    "BIS-mitra एक कृत्रिम बुद्धिमत्ता सहायक है, कोई आधिकारिक प्राधिकरण नहीं।",
    "यह कानूनी सलाह नहीं दे सकता।",
    "यह BIS अधिकारियों का स्थान नहीं ले सकता।",
    "यह प्रमाणन की गारंटी नहीं दे सकता।",
    "यह निजी या गोपनीय डेटा एक्सेस नहीं करता।",
    "लेबल फोटो स्थानीय रूप से प्रोसेस होते हैं, संग्रहीत नहीं किए जाते।",
    "हमेशा आधिकारिक स्रोत से सत्यापित करें: bis.gov.in",
  ],
  cannotDo: [
    "कानूनी सलाह देना",
    "BIS अधिकारियों का स्थान लेना",
    "प्रमाणन की गारंटी देना",
    "निजी/गोपनीय डेटा एक्सेस करना",
    "आधिकारिक अधिसूचनाएँ जारी करना",
    "शुल्क वसूलना या भुगतान प्रोसेस करना",
  ],
} as const;

export interface DisclaimerBannerProps {
  variant?: "banner" | "inline" | "modal" | "footer";
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
}

export const DisclaimerBanner = forwardRef<HTMLDivElement, DisclaimerBannerProps>(
  ({ className, variant = "banner", dismissible = true, onDismiss, ...props }, ref) => {
    const [showFull, setShowFull] = useState(false);

    if (variant === "inline") {
      return (
        <p
          ref={ref}
          className={cn(
            "font-body text-sm text-muted-foreground",
            "flex items-center gap-1.5",
            className
          )}
          {...props}
        >
          <InlineWarli scene="question" size={14} color="kumkum" />
          <span>{DISCLAIMER_TEXT.short}</span>
        </p>
      );
    }

    if (variant === "footer") {
      return (
        <p
          ref={ref}
          className={cn(
            "font-label text-[10px] text-muted-foreground/60",
            "text-center",
            className
          )}
          {...props}
        >
          {DISCLAIMER_TEXT.short}
        </p>
      );
    }

    if (variant === "modal") {
      return (
        <div
          ref={ref}
          className={cn(
            "card-paper rounded-[0.75rem_1rem_0.5rem_0.75rem] p-6 max-w-md",
            className
          )}
          role="dialog"
          aria-modal="true"
          aria-labelledby="disclaimer-title"
          {...props}
        >
          <div className="flex items-start gap-3 mb-4">
            <WarliIllustration scene="question" size="lg" color="kumkum" className="flex-shrink-0 mt-1" />
            <div>
              <h3 id="disclaimer-title" className="font-heading text-lg font-semibold text-kumkum">
                महत्वपूर्ण अस्वीकरण
              </h3>
              <p className="font-body text-sm text-muted-foreground mt-1">
                BIS-mitra का उपयोग करने से पहले कृपया पढ़ें
              </p>
            </div>
          </div>
          <ul className="space-y-2 mb-6" role="list">
            {DISCLAIMER_TEXT.cannotDo.map((item, i) => (
              <li key={i} className="font-body text-sm text-foreground/90 flex items-start gap-2">
                <svg className="w-4 h-4 text-kumkum flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="pt-4 border-t border-border/50">
            <p className="font-body text-xs text-muted-foreground text-center mb-4">
              सभी जानकारी सत्यापित करें{" "}
              <a href="https://www.bis.gov.in" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                bis.gov.in
              </a>{" "}
              पर।
            </p>
            <Button variant="primary" className="w-full" onClick={onDismiss}>
              समझ गया
            </Button>
          </div>
        </div>
      );
    }

    // Default: banner
    return (
      <div
        ref={ref}
        className={cn(
          "disclaimer-banner card-paper p-4 md:p-6",
          "border border-border/50",
          "bg-kumkum-pale/30 border-kumkum/30",
          "relative",
          className
        )}
        role="note"
        aria-live="polite"
        {...props}
      >
        <div className="flex items-start gap-3">
          <WarliIllustration scene="question" size="lg" color="kumkum" className="flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <div className="disclaimer-title font-heading text-sm font-semibold text-kumkum flex items-center gap-2 mb-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              अस्वीकरण
            </div>
            <p className="disclaimer-text font-body text-sm text-foreground/80 leading-relaxed">
              {DISCLAIMER_TEXT.full[0]} {DISCLAIMER_TEXT.full[1]} {DISCLAIMER_TEXT.full[2]}
              <button
                type="button"
                onClick={() => setShowFull(!showFull)}
                className="text-primary hover:underline text-sm font-label ml-1"
              >
                {showFull ? "कम दिखाएँ" : "और पढ़ें"}
              </button>
            </p>
            {showFull && (
              <ul className="mt-3 space-y-1.5 pl-4" role="list">
                {DISCLAIMER_TEXT.cannotDo.map((item, i) => (
                  <li key={i} className="font-body text-xs text-foreground/70 flex items-start gap-1.5">
                    <svg className="w-3.5 h-3.5 text-kumkum flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 font-body text-xs text-muted-foreground">
              सत्यापित करें:{" "}
              <a href="https://www.bis.gov.in" target="_blank" rel="noopener noreferrer" className="text-kumkum hover:text-kumkum-hover underline">
                bis.gov.in
              </a>
            </p>
          </div>
          {dismissible && onDismiss && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onDismiss}
              aria-label="अस्वीकरण बंद करें"
              className="flex-shrink-0 text-kumkum hover:bg-kumkum-pale"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Button>
          )}
        </div>
      </div>
    );
  }
);

DisclaimerBanner.displayName = "DisclaimerBanner";

/* Inline disclaimer for chat messages */
export const InlineDisclaimer = ({ className }: { className?: string }) => (
  <p className={cn("font-body text-xs text-muted-foreground/80 flex items-center gap-1", className)}>
    <InlineWarli scene="question" size={12} color="kumkum" />
    <span>BIS-mitra एक सहायक है, प्राधिकरण नहीं। सत्यापित करें bis.gov.in पर।</span>
  </p>
);

/* Disclaimer for compliance results */
export const ComplianceDisclaimer = ({ className }: { className?: string }) => (
  <div className={cn("card-paper p-3 bg-kumkum-pale/30 border border-kumkum/30 rounded-lg", className)}>
    <div className="flex items-start gap-2">
      <WarliIllustration scene="question" size="md" color="kumkum" className="flex-shrink-0 mt-0.5" />
      <div>
        <p className="font-label text-xs font-semibold text-kumkum mb-1">महत्वपूर्ण</p>
        <ul className="font-body text-xs text-foreground/80 space-y-1" role="list">
          <li>• यह मार्गदर्शन है, आधिकारिक निर्णय नहीं</li>
          <li>• BIS क्षेत्रीय कार्यालय से पुष्टि करें</li>
          <li>• शुल्क और समय-सीमा बदल सकते हैं</li>
          <li>• लेबल फोटो संग्रहीत नहीं किए जाते</li>
        </ul>
      </div>
    </div>
  </div>
);