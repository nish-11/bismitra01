"use client";

import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export type WarliScene =
  | "kitchen"
  | "kirana-shop"
  | "workshop"
  | "lab"
  | "home"
  | "farm"
  | "school"
  | "office"
  | "question"
  | "standard"
  | "certificate"
  | "search";

const scenePaths: Record<WarliScene, string> = {
  kitchen: "/illustrations/kitchen.svg",
  "kirana-shop": "/illustrations/kirana-shop.svg",
  workshop: "/illustrations/workshop.svg",
  lab: "/illustrations/lab.svg",
  home: "/illustrations/home.svg",
  farm: "/illustrations/farm.svg",
  school: "/illustrations/school.svg",
  office: "/illustrations/office.svg",
  question: "/illustrations/question.svg",
  standard: "/illustrations/standard.svg",
  certificate: "/illustrations/certificate.svg",
  search: "/illustrations/search.svg",
};

export interface WarliIllustrationProps extends HTMLAttributes<HTMLDivElement> {
  scene: WarliScene;
  size?: "sm" | "md" | "lg" | "xl" | "full";
  animated?: boolean;
  color?: "indigo" | "terracotta" | "turmeric" | "leaf" | "muted" | "kumkum" | "white";
  title?: string; // For accessibility
}

const sizeClasses = {
  sm: "w-16 h-16",
  md: "w-24 h-24",
  lg: "w-32 h-32",
  xl: "w-40 h-40",
  full: "w-full h-auto",
};

const colorFilters = {
  indigo: "drop-shadow(0 1px 2px rgba(43, 58, 103, 0.1))",
  terracotta: "drop-shadow(0 1px 2px rgba(176, 82, 59, 0.1))",
  turmeric: "drop-shadow(0 1px 2px rgba(232, 163, 23, 0.15))",
  leaf: "drop-shadow(0 1px 2px rgba(79, 111, 58, 0.1))",
  muted: "drop-shadow(0 1px 2px rgba(43, 58, 103, 0.05)) opacity-60",
  kumkum: "drop-shadow(0 1px 2px rgba(192, 57, 43, 0.1))",
  white: "drop-shadow(0 1px 2px rgba(255, 255, 255, 0.1))",
};

export const WarliIllustration = forwardRef<HTMLDivElement, WarliIllustrationProps>(
  ({ className, scene, size = "md", animated = false, color = "indigo", title, ...props }, ref) => {
    const path = scenePaths[scene] || scenePaths.question;

    return (
      <div
        ref={ref}
        className={cn(
          "warli-scene inline-flex items-center justify-center",
          sizeClasses[size],
          animated && "animate-warli-breathe",
          className
        )}
        {...props}
      >
        <svg
          className="w-full h-full"
          style={{ filter: colorFilters[color] } as React.CSSProperties}
          aria-hidden="true"
        >
          <use href={`${path}#${scene}`} />
        </svg>
        {/* Fallback for browsers that don't support <use> with external SVG */}
        <img
          src={path}
          alt={title || `Warli illustration: ${scene}`}
          className="w-full h-full hidden"
          aria-hidden="true"
        />
      </div>
    );
  }
);

WarliIllustration.displayName = "WarliIllustration";

/* Inline Warli - for use within text/buttons */
export interface InlineWarliProps extends HTMLAttributes<HTMLSpanElement> {
  scene: WarliScene;
  size?: number; // in pixels
  color?: "indigo" | "terracotta" | "turmeric" | "leaf" | "muted" | "kumkum" | "white";
}

export const InlineWarli = forwardRef<HTMLSpanElement, InlineWarliProps>(
  ({ className, scene, size = 20, color = "indigo", ...props }, ref) => {
    const path = scenePaths[scene] || scenePaths.question;

    return (
      <span
        ref={ref}
        className={cn("inline-flex items-center", className)}
        style={{ width: size, height: size } as React.CSSProperties}
        {...props}
      >
        <img
          src={path}
          alt=""
          aria-hidden="true"
          className="w-full h-full"
          style={{ filter: colorFilters[color] } as React.CSSProperties}
        />
      </span>
    );
  }
);

InlineWarli.displayName = "InlineWarli";