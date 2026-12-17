"use client";

import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";
import { WarliIllustration } from "./WarliIllustration";
import { Button } from "./Button";

export interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  illustration?: "kitchen" | "kirana-shop" | "workshop" | "lab" | "home" | "farm" | "school" | "office" | "question" | "standard" | "certificate" | "search";
  action?: {
    label: string;
    onClick: () => void;
    variant?: "primary" | "secondary" | "terracotta" | "leaf" | "outline" | "ghost";
  };
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "py-8 px-4",
  md: "py-12 px-6",
  lg: "py-16 px-8",
};

const illustrationSizes = {
  sm: "md" as const,
  md: "lg" as const,
  lg: "xl" as const,
};

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ className, title, description, illustration = "question", action, size = "md", children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "empty-state flex flex-col items-center justify-center text-center",
          sizeClasses[size],
          className
        )}
        {...props}
      >
        <WarliIllustration
          scene={illustration}
          size={illustrationSizes[size]}
          color="muted"
          className="mb-4 md:mb-6"
          title=""
          aria-hidden="true"
        />
        <h3 className="empty-state-title font-heading text-xl md:text-2xl text-foreground mb-2">
          {title}
        </h3>
        {description && (
          <p className="empty-state-text font-body text-muted-foreground max-w-sm mb-6">
            {description}
          </p>
        )}
        {action && (
          <Button variant={action.variant || "primary"} onClick={action.onClick} className="mt-2">
            {action.label}
          </Button>
        )}
        {children}
      </div>
    );
  }
);

EmptyState.displayName = "EmptyState";

/* Specific empty states for common scenarios */
export const EmptyStates = {
  noStandards: () => (
    <EmptyState
      title="कोई मानक नहीं मिले"
      description="अपनी खोज बदलें या फ़िल्टर हटाकर फिर से कोशिश करें।"
      illustration="standard"
      action={{ label: "सभी फ़िल्टर साफ़ करें", variant: "outline", onClick: () => {} }}
    />
  ),

  noLabs: () => (
    <EmptyState
      title="कोई प्रयोगशाला नहीं मिली"
      description="इस क्षेत्र या मानक के लिए कोई NABL-मान्यता प्राप्त लैब नहीं है।"
      illustration="lab"
      action={{ label: "खोज विस्तारित करें", variant: "outline", onClick: () => {} }}
    />
  ),

  noChatHistory: () => (
    <EmptyState
      title="नमस्ते! मैं BIS-mitra हूँ"
      description="भारतीय मानकों, प्रमाणन, परीक्षण लैब और गुणवत्ता नियंत्रण आदेशों के बारे में मुझसे कुछ भी पूछें।"
      illustration="question"
    />
  ),

  noComplianceResults: () => (
    <EmptyState
      title="अनुपालन जाँच पूरी हुई"
      description="इस उत्पाद के लिए कोई अनिवार्य मानक लागू नहीं होता। फिर भी स्वैच्छिक मानक अपनाना अच्छा अभ्यास है।"
      illustration="certificate"
    />
  ),

  noQCOs: () => (
    <EmptyState
      title="कोई गुणवत्ता नियंत्रण आदेश नहीं"
      description="वर्तमान में चयनित श्रेणी के लिए कोई सक्रिय QCO नहीं है।"
      illustration="search"
    />
  ),

  noSearchResults: (query: string) => (
    <EmptyState
      title={`"${query}" के लिए कोई परिणाम नहीं`}
      description="अपनी वर्तनी जाँचें या अलग कीवर्ड आज़माएँ।"
      illustration="search"
    />
  ),
};