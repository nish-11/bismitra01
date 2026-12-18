"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";

export interface QCOSectionProps {
  className?: string;
}

const QCO_CARDS = [
  {
    category: "Smart Ceiling Fans",
    hsCode: "8414",
    standard: "IS 374",
    date: "01 Jul 2025",
    status: "Gazetted",
    statusColor: "navy",
    daysLeft: 45,
    tilt: "-rotate-1",
  },
  {
    category: "Electric Water Heaters",
    hsCode: "8516",
    standard: "IS 302-2-21",
    date: "01 Oct 2025",
    status: "Gazetted",
    statusColor: "navy",
    daysLeft: 120,
    tilt: "rotate-[0.8deg]",
  },
  {
    category: "Pressure Cookers",
    hsCode: "7323",
    standard: "IS 2347",
    date: "01 Jan 2026",
    status: "Gazetted",
    statusColor: "navy",
    daysLeft: 210,
    tilt: "-rotate-[0.6deg]",
  },
  {
    category: "Two-Wheeler Helmets",
    hsCode: "6506",
    standard: "IS 4151",
    date: "01 Apr 2026",
    status: "Gazetted",
    statusColor: "navy",
    daysLeft: 300,
    tilt: "rotate-1",
  },
  {
    category: "Cement (OPC, PPC)",
    hsCode: "2523",
    standard: "IS 269 / IS 1489",
    date: "01 Jul 2025",
    status: "In Force",
    statusColor: "leaf",
    daysLeft: 0,
    tilt: "-rotate-[0.8deg]",
  },
  {
    category: "Drinking Water (Packaged)",
    hsCode: "2201",
    standard: "IS 14543",
    date: "01 Oct 2025",
    status: "Gazetted",
    statusColor: "navy",
    daysLeft: 120,
    tilt: "rotate-[0.5deg]",
  },
];

const STATUS_COLORS = {
  navy: "badge-stamp-gazetted",
  leaf: "badge-stamp-checked",
  gold: "badge-stamp-voluntary",
  terracotta: "badge-stamp-mandatory",
};

export const QCOSection = ({ className }: QCOSectionProps) => {
  return (
    <section
      className={cn("section-heritage", className)}
      aria-labelledby="qco-heading"
    >
      {/* Subtle floral motif */}
      <div className="absolute inset-0 floral-motif-subtle pointer-events-none" aria-hidden="true" />

      <div className="container-heritage relative z-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8">
          <div>
            <span className="section-label inline-block">Suchna Patta • Notice Board</span>
            <h2 id="qco-heading" className="section-heading">
              Quality Control Orders
            </h2>
          </div>
          <p className="section-description max-w-xl text-base sm:text-lg">
            Quality Control Orders (QCOs) make BIS certification mandatory for notified products.
            Manufacturers must obtain a BIS licence before selling these products in India.
          </p>
        </div>

        <Link
          href="/qcos"
          className="inline-flex items-center gap-1.5 font-label text-sm font-medium text-terracotta hover:text-terracotta-hover mb-6 transition-colors"
        >
          View all QCOs on Suchna Patta →
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </Link>

        {/* Warm Wooden Suchna Patta Notice Board */}
        <div className="suchna-patta-board">
          {/* Brass corner studs */}
          <span className="hidden sm:block absolute top-2.5 left-2.5 w-2.5 h-2.5 rounded-full bg-gold border border-amber-900/50" aria-hidden="true" />
          <span className="hidden sm:block absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-gold border border-amber-900/50" aria-hidden="true" />
          <span className="hidden sm:block absolute bottom-2.5 left-2.5 w-2.5 h-2.5 rounded-full bg-gold border border-amber-900/50" aria-hidden="true" />
          <span className="hidden sm:block absolute bottom-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-gold border border-amber-900/50" aria-hidden="true" />

          {/* Notice Board Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-[#8B5A2B]/30">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-kumkum" aria-hidden="true" />
              <span className="font-heading text-base sm:text-lg font-semibold text-[#3D2510]">
                Notice Board — Mandatory QCO Notices
              </span>
            </div>
            <span className="font-label text-xs text-[#5A3A1E]">
              Pinned Parchi Slips • Verify on ManakOnline
            </span>
          </div>

          {/* Tilted, Pinned Parchi-Style Paper Slips */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7">
            {QCO_CARDS.map((qco, i) => (
              <article
                key={qco.category}
                className={cn(
                  "parchi-slip p-5 pt-6 animate-slide-up border-l-4 border-l-gold",
                  qco.tilt
                )}
                style={{ animationDelay: `${i * 80}ms` } as React.CSSProperties}
              >
                {/* Pushpin */}
                <div className="pushpin" aria-hidden="true" />

                {/* Top row: Date & Status Stamp */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-label text-[11px] font-medium px-2 py-0.5 rounded bg-gold-pale text-text-primary border border-gold-light">
                    {qco.date}
                  </span>
                  <span
                    className={cn(
                      "badge-stamp text-[10px] px-2 py-0.5",
                      STATUS_COLORS[qco.statusColor as keyof typeof STATUS_COLORS]
                    )}
                  >
                    {qco.status}
                  </span>
                </div>

                <h3 className="font-heading text-lg font-semibold text-foreground mb-1.5">
                  {qco.category}
                </h3>

                <p className="font-body text-xs sm:text-sm text-text-secondary mb-3">
                  HSN: {qco.hsCode} • Standard: <span className="font-medium text-foreground">{qco.standard}</span>
                </p>

                <div className="flex items-center justify-between gap-2 mt-2">
                  <Link
                    href="/qcos"
                    className="font-label text-xs font-medium text-terracotta hover:text-terracotta-hover inline-flex items-center gap-1 transition-colors"
                  >
                    View details
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                  {qco.daysLeft > 0 && (
                    <span className="font-label text-xs font-semibold text-kumkum">
                      {qco.daysLeft} days left
                    </span>
                  )}
                </div>

                <p className="font-label text-[10px] text-text-muted mt-3 pt-2 border-t border-border/50">
                  Demo data — verify on ManakOnline
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

QCOSection.displayName = "QCOSection";
