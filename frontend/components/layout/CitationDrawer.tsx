"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui";
import { WarliIllustration } from "@/components/ui";

interface Citation {
  doc: string;
  is_code: string;
  clause: string;
  page: number;
  text?: string;
  score?: number;
}

interface CitationDrawerProps {
  citations: Citation[];
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

export const CitationDrawer = forwardRef<HTMLElement, CitationDrawerProps>(
  ({ className, citations, isOpen, onClose, ...props }, ref) => {
    const groupedCitations = citations.reduce((acc, citation) => {
      const key = citation.is_code;
      if (!acc[key]) acc[key] = [];
      acc[key].push(citation);
      return acc;
    }, {} as Record<string, Citation[]>);

    return (
      <aside
        ref={ref}
        className={cn(
          "citation-drawer fixed right-0 top-0 h-full w-full md:w-[384px] lg:w-[420px]",
          "bg-card border-l border-border shadow-drawer",
          "transform transition-transform duration-300 ease-out z-50",
          "flex flex-col",
          isOpen ? "translate-x-0" : "translate-x-full",
          className
        )}
        aria-label="उद्धरण निरीक्षक"
        {...props}
      >
        {/* Header */}
        <div className="citation-drawer-header flex items-center justify-between p-4 border-b border-border/50 bg-paper-warm/50 backdrop-blur-sm sticky top-0 z-10">
          <h2 className="citation-drawer-title font-heading text-lg text-foreground flex items-center gap-2">
            <WarliIllustration scene="standard" size="md" color="indigo" />
            उद्धरण ({citations.length})
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="उद्धरण बंद करें">
            <WarliIllustration scene="question" size="sm" color="indigo" style={{ transform: "rotate(45deg)" } as React.CSSProperties} />
          </Button>
        </div>

        {/* Content */}
        <div className="citation-drawer-content flex-1 overflow-y-auto p-4 space-y-4">
          {citations.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <WarliIllustration scene="search" size="lg" color="muted" className="mb-3" />
              <p className="font-body text-sm">कोई उद्धरण उपलब्ध नहीं</p>
              <p className="font-body text-xs mt-1">उत्तर में स्रोत दिखेंगे यहाँ</p>
            </div>
          ) : (
            Object.entries(groupedCitations).map(([isCode, items]) => (
              <div key={isCode} className="space-y-3">
                <div className="flex items-center gap-2 px-2">
                  <span className="badge-stamp badge-stamp-gazetted text-[10px] px-2 py-0.5">
                    {isCode}
                  </span>
                  <span className="font-label text-xs text-muted-foreground">
                    {items.length} खंड
                  </span>
                </div>
                {items.map((citation, index) => (
                  <div
                    key={`${isCode}-${index}`}
                    className="citation-item card-paper p-4 animate-slide-in"
                    style={{ animationDelay: `${index * 50}ms` } as React.CSSProperties}
                  >
                    <div className="citation-item-header flex items-start gap-2 mb-2">
                      <span className="citation-item-source font-label text-xs text-primary font-medium">
                        खंड {citation.clause}
                      </span>
                      <span className="citation-item-page font-label text-xs text-muted-foreground">
                        पृष्ठ {citation.page}
                      </span>
                    </div>
                    {citation.text && (
                      <p className="citation-item-text font-body text-sm text-foreground/90 leading-relaxed">
                        {citation.text}
                      </p>
                    )}
                    {citation.score !== undefined && (
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-turmeric rounded-full transition-all duration-500"
                            style={{ width: `${Math.round(citation.score * 100)}%` } as React.CSSProperties}
                          />
                        </div>
                        <span className="font-label text-xs text-muted-foreground">
                          {Math.round(citation.score * 100)}%
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))
          )}

          {/* Disclaimer */}
          <div className="pt-4 border-t border-border/50">
            <p className="font-body text-xs text-muted-foreground text-center leading-relaxed">
              <strong className="font-label">अस्वीकरण:</strong> BIS-mitra एक AI सहायक है, प्राधिकरण नहीं।
              सभी जानकारी सत्यापित करें{" "}
              <a href="https://www.bis.gov.in" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                bis.gov.in
              </a>{" "}
              पर।
            </p>
          </div>
        </div>
      </aside>
    );
  }
);

CitationDrawer.displayName = "CitationDrawer";