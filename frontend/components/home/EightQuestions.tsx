"use client";

import { cn } from "@/lib/utils";

export interface EightQuestionsProps {
  className?: string;
}

const QUESTIONS = [
  "Which Indian Standard applies to my product?",
  "What does a particular standard cover?",
  "Is certification mandatory for my product?",
  "Which Quality Control Order applies?",
  "How do I apply for BIS certification?",
  "Where can I find a testing laboratory?",
  "What does the ISI mark mean?",
  "How can I verify a product's BIS licence?",
];

export const EightQuestions = ({ className }: EightQuestionsProps) => {
  return (
    <section
      className={cn("section-heritage bg-gold-pale/30", className)}
      aria-labelledby="questions-heading"
    >
      {/* Subtle mandala motif */}
      <div className="absolute inset-0 mandala-motif opacity-5" aria-hidden="true" />

      <div className="container-heritage relative z-10">
        <div className="text-center mb-12 md:mb-16">
          <span className="section-label">Assistant Capabilities</span>
          <h2 id="questions-heading" className="section-heading">
            Eight things you can ask BIS-mitra
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 max-w-4xl mx-auto">
          {QUESTIONS.map((question, i) => (
            <article
              key={question}
              className={cn(
                "card-heritage p-5 md:p-6 relative animate-slide-up",
                "border-l-4 border-gold"
              )}
              style={{ animationDelay: `${i * 60}ms` } as React.CSSProperties}
            >
              <div className="flex gap-3">
                {/* Number */}
                <span className="font-heading text-3xl font-bold text-gold/30 flex-shrink-0 leading-none">
                  {String(i + 1).padStart(2, "0")}
                </span>

                {/* Question */}
                <div className="flex-1 pt-1">
                  <p className="font-body text-text-primary leading-relaxed">
                    {question}
                  </p>
                </div>
              </div>

              {/* Subtle decorative accent */}
              <div className="absolute bottom-3 right-3 floral-motif w-10 h-10 opacity-5" aria-hidden="true" />
            </article>
          ))}
        </div>

        <div className="text-center mt-10">
          <a
            href="/assistant"
            className="btn-primary text-base px-8 py-3"
          >
            Open Assistant →
          </a>
        </div>
      </div>
    </section>
  );
};

EightQuestions.displayName = "EightQuestions";