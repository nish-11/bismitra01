"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export interface HeroGreetingProps {
  className?: string;
  language?: "en" | "hi";
}

export const HeroGreeting = ({ className }: HeroGreetingProps) => {
  const router = useRouter();
  const { t } = useLanguage();
  const [heroQuery, setHeroQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = heroQuery.trim();
    if (trimmed) {
      router.push(`/assistant?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/assistant");
    }
  };

  const handleScanClick = () => {
    const scannerEl = document.getElementById("label-scanner");
    if (scannerEl) {
      scannerEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      className={cn(
        "relative text-center py-8 sm:py-12 md:py-16 lg:py-20 px-2 sm:px-4 overflow-hidden",
        className
      )}
      aria-labelledby="hero-heading"
    >
      {/* Subtle floral motif background */}
      <div
        className="absolute inset-0 floral-motif-subtle pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Community Standards Guide label */}
        <span className="section-label inline-block">{t("brand.tagline")}</span>

        {/* Main heading */}
        <h1
          id="hero-heading"
          className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-5"
        >
          {t("home.greeting")}
        </h1>

        {/* Description */}
        <p className="section-description mx-auto mb-8 md:mb-10 text-base sm:text-lg md:text-xl">
          Ask in plain language. Every answer is drawn from BIS&apos;s published standards, Quality Control Orders, and laboratory records – with citations so you can verify.
        </p>

        {/* Search/Input Container */}
        <div className="max-w-3xl mx-auto">
          <div className="relative bg-card border-2 border-terracotta/35 rounded-xl p-1 shadow-card">
            <form className="flex flex-col md:flex-row gap-3 p-3 sm:p-4" onSubmit={handleSubmit}>
              <label htmlFor="hero-search" className="sr-only">
                Search for standards, QCOs, or labs
              </label>
              <input
                id="hero-search"
                type="text"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="e.g. I manufacture stainless steel pressure cookers..."
                className="flex-1 min-h-[48px] px-4 py-2 rounded-lg bg-transparent border border-border/60 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 font-body text-base sm:text-lg text-text-primary placeholder:text-text-muted"
                autoComplete="off"
              />
              <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                <button
                  type="submit"
                  className="btn-primary text-sm sm:text-base px-5 py-3 whitespace-nowrap"
                  aria-label="Ask BIS-mitra"
                >
                  Ask BIS-mitra →
                </button>
                <button
                  type="button"
                  onClick={handleScanClick}
                  className="btn-outline-terracotta text-sm sm:text-base px-5 py-3 flex items-center justify-center gap-2 whitespace-nowrap"
                  aria-label="Scan a product label"
                >
                  <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>Scan a product label</span>
                </button>
              </div>
            </form>
          </div>

          {/* Try Asking Chips */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <span className="font-label text-xs font-semibold tracking-wider uppercase text-text-muted">
              TRY ASKING:
            </span>
            <div className="flex flex-wrap justify-center gap-2">
              {[
                "LED bulbs certification",
                "IS for cement",
                "Food storage containers",
                "Mobile phone chargers",
              ].map((chip, i) => (
                <button
                  key={chip}
                  type="button"
                  className="chip-heritage text-xs sm:text-sm"
                  onClick={() => setHeroQuery(chip)}
                  style={{ animationDelay: `${i * 50}ms` } as React.CSSProperties}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

HeroGreeting.displayName = "HeroGreeting";
