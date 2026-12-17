"use client";

import { cn } from "@/lib/utils";

export interface CertificationMarksProps {
  className?: string;
}

const MARKS = [
  {
    id: "isi",
    title: "ISI Standard Mark (Scheme I)",
    description: "Indicates product conformity to the relevant Indian Standard under the applicable certification scheme (Scheme I of Schedule II, BIS (Conformity Assessment) Regulations, 2018). The manufacturer is permitted to use the ISI mark on products that conform to the specified Indian Standard.",
    details: [
      "Applicable to products under mandatory certification",
      "Factory inspection and product testing required",
      "Licence granted by BIS after assessment",
      "Surveillance through factory and market samples",
    ],
    icon: (
      <svg className="w-16 h-16 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10" strokeWidth={2} />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12l2 2 4-4" />
        <text x="12" y="22" textAnchor="middle" fontSize="6" fontFamily="serif" fill="currentColor">ISI</text>
      </svg>
    ),
  },
  {
    id: "crs",
    title: "Compulsory Registration Scheme (Scheme II)",
    description: "Applicable registration framework for notified products, including relevant electronics and IT goods. Under Scheme II, manufacturers self-declare conformity after testing in BIS-recognised labs and register with BIS. No factory inspection is required for registration.",
    details: [
      "Applicable to notified electronics & IT goods",
      "Testing in BIS-recognised lab required",
      "Self-declaration of conformity (SDoC)",
      "Registration granted by BIS",
      "No factory inspection for registration",
    ],
    icon: (
      <svg className="w-16 h-16 text-terracotta" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth={2} />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4" />
        <text x="12" y="19" textAnchor="middle" fontSize="5" fontFamily="serif" fill="currentColor">CRS</text>
      </svg>
    ),
  },
];

export const CertificationMarks = ({ className }: CertificationMarksProps) => {
  return (
    <section
      className={cn("section-heritage", className)}
      aria-labelledby="marks-heading"
    >
      {/* Subtle paisley motif */}
      <div className="absolute inset-0 paisley-motif opacity-5" aria-hidden="true" />

      <div className="container-heritage relative z-10">
        <div className="text-center mb-12 md:mb-16">
          <span className="section-label">Know the Marks</span>
          <h2 id="marks-heading" className="section-heading">
            BIS Certification Marks
          </h2>
          <p className="section-description mx-auto mt-4">
            Understand the different BIS certification marks and what they represent.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {MARKS.map((mark) => (
            <article
              key={mark.id}
              className="card-heritage p-6 md:p-8"
            >
              <div className="flex flex-col md:flex-row gap-6">
                {/* Icon */}
                <div className="flex-shrink-0" aria-hidden="true">
                  {mark.icon}
                </div>

                {/* Content */}
                <div className="flex-1">
                  <h3 className="font-heading text-xl md:text-2xl font-medium text-foreground mb-3">
                    {mark.title}
                  </h3>

                  <p className="font-body text-text-secondary leading-relaxed mb-4">
                    {mark.description}
                  </p>

                  <ul className="space-y-2 font-body text-text-secondary" role="list">
                    {mark.details.map((detail, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <svg className="w-5 h-5 flex-shrink-0 text-gold mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Educational illustration notice */}
                  <p className="font-label text-xs text-text-muted mt-4 pt-4 border-t border-border/50">
                    Educational illustration only — not an official certification mark
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

CertificationMarks.displayName = "CertificationMarks";