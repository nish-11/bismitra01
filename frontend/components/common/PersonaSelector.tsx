"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui";
import { WarliIllustration, InlineWarli } from "@/components/ui";

export type Persona = "msme" | "consumer" | "student";

const PERSONA_DATA: Record<Persona, { label: string; description: string; icon: string; color: string }> = {
  msme: {
    label: "Entrepreneur / Manufacturer",
    description: "Certification, compliance, fees",
    icon: "workshop",
    color: "terracotta",
  },
  consumer: {
    label: "Consumer",
    description: "Hallmarking, complaints, safety",
    icon: "home",
    color: "leaf",
  },
  student: {
    label: "Student / Researcher",
    description: "Standards search, clause details",
    icon: "school",
    color: "indigo",
  },
};

export interface PersonaSelectorProps {
  value: Persona;
  onChange: (persona: Persona) => void;
  variant?: "cards" | "pills" | "list";
  className?: string;
  disabled?: boolean;
}

export const PersonaSelector = forwardRef<HTMLDivElement, PersonaSelectorProps>(
  ({ className, value, onChange, variant = "cards", disabled, ...props }, ref) => {
    const handleSelect = (persona: Persona) => {
      if (!disabled) onChange(persona);
    };

    if (variant === "pills") {
      return (
        <div
          ref={ref}
          className={cn("flex flex-wrap gap-2", className)}
          role="radiogroup"
          aria-label="Select user type"
          {...props}
        >
          {(Object.keys(PERSONA_DATA) as Persona[]).map((persona) => {
            const data = PERSONA_DATA[persona];
            const isActive = value === persona;
            return (
              <button
                key={persona}
                role="radio"
                aria-checked={isActive}
                onClick={() => handleSelect(persona)}
                disabled={disabled}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 font-label text-sm font-medium",
                  "rounded-full border-2 transition-all duration-200",
                  "min-h-[44px]",
                  isActive
                    ? "bg-turmeric border-turmeric text-white shadow-[0_2px_8px_rgba(232,163,23,0.3)]"
                    : "bg-paper-white border-border text-foreground hover:border-turmeric hover:text-turmeric hover:bg-turmeric-pale",
                  disabled && "opacity-50 cursor-not-allowed"
                )}
              >
                <InlineWarli scene={data.icon as any} size={16} color={isActive ? "white" : data.color as any} />
                <span>{data.label}</span>
              </button>
            );
          })}
        </div>
      );
    }

    if (variant === "list") {
      return (
        <div
          ref={ref}
          className={cn("space-y-2", className)}
          role="radiogroup"
          aria-label="Select user type"
          {...props}
        >
          {(Object.keys(PERSONA_DATA) as Persona[]).map((persona) => {
            const data = PERSONA_DATA[persona];
            const isActive = value === persona;
            return (
              <button
                key={persona}
                role="radio"
                aria-checked={isActive}
                onClick={() => handleSelect(persona)}
                disabled={disabled}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5",
                  "font-body text-sm text-left",
                  "rounded-lg border-2 transition-all duration-200",
                  "min-h-[44px]",
                  isActive
                    ? "bg-turmeric-pale border-turmeric text-foreground"
                    : "bg-paper-white border-border hover:border-turmeric hover:bg-turmeric-pale/50",
                  disabled && "opacity-50 cursor-not-allowed"
                )}
              >
                <InlineWarli scene={data.icon as any} size={20} color={data.color as any} />
                <div className="flex-1 text-left">
                  <div className="font-label font-medium">{data.label}</div>
                  <div className="text-xs text-muted-foreground">{data.description}</div>
                </div>
                {isActive && (
                  <InlineWarli scene="standard" size={16} color="turmeric" />
                )}
              </button>
            );
          })}
        </div>
      );
    }

    // Default: cards
    return (
      <div
        ref={ref}
        className={cn("grid grid-cols-1 gap-3", className)}
        role="radiogroup"
        aria-label="Select user type"
        {...props}
      >
        {(Object.keys(PERSONA_DATA) as Persona[]).map((persona) => {
          const data = PERSONA_DATA[persona];
          const isActive = value === persona;
          return (
            <button
              key={persona}
              role="radio"
              aria-checked={isActive}
              onClick={() => handleSelect(persona)}
              disabled={disabled}
              className={cn(
                "relative p-4",
                "card-paper",
                "text-center",
                "transition-all duration-300",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                isActive
                  ? "border-2 border-turmeric shadow-[0_4px_16px_-4px_rgba(232,163,23,0.4)]"
                  : "border border-border/50 hover:border-turmeric hover:shadow-card-hover",
                disabled && "opacity-50 cursor-not-allowed"
              )}
            >
              <div className="absolute -top-2 -right-2">
                {isActive && (
                  <div className="w-5 h-5 bg-turmeric rounded-full flex items-center justify-center">
                    <InlineWarli scene="standard" size={10} color="white" />
                  </div>
                )}
              </div>
              <WarliIllustration
                scene={data.icon as any}
                size="lg"
                color={isActive ? data.color as any : "muted"}
                className="mb-3"
              />
              <div className="font-heading text-base font-medium text-foreground mb-1">
                {data.label}
              </div>
              <div className="font-body text-xs text-muted-foreground">
                {data.description}
              </div>
            </button>
          );
        })}
      </div>
    );
  }
);

PersonaSelector.displayName = "PersonaSelector";