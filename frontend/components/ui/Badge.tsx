"use client";

import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "primary" | "secondary" | "terracotta" | "leaf" | "kumkum" | "muted" | "stamp";
  stampType?: "mandatory" | "gazetted" | "checked" | "voluntary" | "certified";
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "primary", stampType, children, ...props }, ref) => {
    const variants = {
      primary: "bg-turmeric-pale text-turmeric border border-turmeric/20",
      secondary: "bg-indigo-pale text-indigo border border-indigo/20",
      terracotta: "bg-terracotta-pale text-terracotta border border-terracotta/20",
      leaf: "bg-leaf-pale text-leaf border border-leaf/20",
      kumkum: "bg-kumkum-pale text-kumkum border border-kumkum/20",
      muted: "bg-muted text-muted-foreground border border-border",
      stamp: "",
    };

    const stampVariants = {
      mandatory: "badge-stamp-mandatory",
      gazetted: "badge-stamp-gazetted",
      checked: "badge-stamp-checked",
      voluntary: "badge-stamp-voluntary",
      certified: "badge-stamp-certified",
    };

    const baseStyles = "inline-flex items-center gap-1.5 font-label text-xs px-2.5 py-1 rounded-full border-2";

    if (variant === "stamp" && stampType) {
      return (
        <span
          ref={ref}
          className={cn(baseStyles, stampVariants[stampType], className)}
          {...props}
        >
          {children}
        </span>
      );
    }

    return (
      <span
        ref={ref}
        className={cn(baseStyles, variants[variant], className)}
        {...props}
      >
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";