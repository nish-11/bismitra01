"use client";

import { cn } from "@/lib/utils";

export interface KnowledgeStatsProps {
  className?: string;
  stats?: Array<{ value: number; label: string; description?: string }>;
}

const DEFAULT_STATS = [
  { value: 755, label: "Indian Standards", description: "in searchable lists" },
  { value: 861, label: "BIS Product Entities", description: "mapped to standards" },
  { value: 42, label: "Quality Control Orders", description: "active & upcoming" },
  { value: 1200, label: "Recognised Labs", description: "NABL & BIS accredited" },
];

export const KnowledgeStats = ({ className, stats = DEFAULT_STATS }: KnowledgeStatsProps) => {
  return (
    <section
      className={cn("section-heritage bg-gold-pale/30", className)}
      aria-labelledby="stats-heading"
    >
      {/* Subtle mandala motif background */}
      <div className="absolute inset-0 mandala-motif opacity-5" aria-hidden="true" />

      <div className="container-heritage relative z-10">
        <div className="text-center mb-12 md:mb-16">
          <span className="section-label">Knowledge Base</span>
          <h2 id="stats-heading" className="section-heading">
            What the knowledge base holds
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {stats.map((stat, i) => (
            <article
              key={stat.label}
              className="card-stats relative animate-slide-up"
              style={{ animationDelay: `${i * 100}ms` } as React.CSSProperties}
            >
              {/* Decorative accent */}
              <div className="absolute top-4 right-4 diya-decoration w-12 h-12 opacity-5" aria-hidden="true" />

              {/* Large numeral */}
              <div className="font-heading text-5xl md:text-6xl lg:text-7xl font-bold text-gold mb-2" aria-hidden="true">
                {stat.value.toLocaleString()}
              </div>

              {/* Label */}
              <h3 className="font-heading text-lg md:text-xl text-foreground mb-1">
                {stat.label}
              </h3>

              {/* Description */}
              {stat.description && (
                <p className="font-body text-sm text-text-secondary">
                  {stat.description}
                </p>
              )}

              {/* Note about demo data */}
              <p className="font-label text-[10px] text-text-muted mt-3">
                Sample values
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

KnowledgeStats.displayName = "KnowledgeStats";