"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui";
import Link from "next/link";

export interface ThreeChecksProps {
  className?: string;
}

const CHECKS = [
  {
    id: "which-standard",
    title: "Which standard?",
    description: "Describe your product in everyday words. Get ranked Indian Standards with geographical status and reasons.",
    link: "/standards",
    linkText: "Browse Standards →",
    icon: (
      <svg className="w-12 h-12 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    id: "certification-required",
    title: "Is certification required?",
    description: "Check whether a product falls under a Quality Control Order, applicable BIS certification scheme and related requirements.",
    link: "/qcos",
    linkText: "Check QCOs →",
    icon: (
      <svg className="w-12 h-12 text-terracotta" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
  {
    id: "where-test",
    title: "Where can I test?",
    description: "Find relevant BIS-recognised laboratories and testing information for your product.",
    link: "/labs",
    linkText: "Find Labs →",
    icon: (
      <svg className="w-12 h-12 text-[var(--color-leaf)]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
      </svg>
    ),
  },
];

export const ThreeChecks = ({ className }: ThreeChecksProps) => {
  return (
    <section
      className={cn("section-heritage", className)}
      aria-labelledby="three-checks-heading"
    >
      {/* Subtle paisley motif background */}
      <div className="absolute inset-0 paisley-motif opacity-5" aria-hidden="true" />

      <div className="container-heritage relative z-10">
        <div className="text-center mb-12 md:mb-16">
          <span className="section-label">At the Dukaan Counter</span>
          <h2 id="three-checks-heading" className="section-heading">
            Three checks, in plain words
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {CHECKS.map((check, i) => (
            <article
              key={check.id}
              className={cn(
                "card-feature relative overflow-hidden group",
                "animate-slide-up"
              )}
              style={{ animationDelay: `${i * 100}ms` } as React.CSSProperties}
            >
              {/* Decorative corner accent */}
              <div className="absolute top-4 right-4 floral-motif w-16 h-16 opacity-5" aria-hidden="true" />

              <div className="flex flex-col h-full">
                {/* Icon */}
                <div className="mb-6" aria-hidden="true">
                  {check.icon}
                </div>

                {/* Title */}
                <h3 className="font-heading text-2xl text-foreground mb-3">
                  {check.title}
                </h3>

                {/* Description */}
                <p className="font-body text-text-secondary leading-relaxed mb-6 flex-1">
                  {check.description}
                </p>

                {/* Link */}
                <Link
                  href={check.link}
                  className="font-label text-sm font-medium text-gold hover:text-gold-hover inline-flex items-center gap-1.5 transition-colors"
                >
                  {check.linkText}
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

ThreeChecks.displayName = "ThreeChecks";