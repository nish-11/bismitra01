"use client";

import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface StampBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  type: "mandatory" | "gazetted" | "checked" | "voluntary" | "certified" | "custom";
  customText?: string;
  rotation?: number;
  size?: "sm" | "md" | "lg";
}

const stampTexts = {
  mandatory: "MANDATORY",
  gazetted: "GAZETTED",
  checked: "CHECKED",
  voluntary: "VOLUNTARY",
  certified: "CERTIFIED",
} as const;

const stampClasses = {
  mandatory: "badge-stamp-mandatory",
  gazetted: "badge-stamp-gazetted",
  checked: "badge-stamp-checked",
  voluntary: "badge-stamp-voluntary",
  certified: "badge-stamp-certified",
  custom: "",
} as const;

const sizeClasses = {
  sm: "px-2 py-1 text-[10px]",
  md: "px-3 py-1.5 text-xs",
  lg: "px-4 py-2 text-sm",
} as const;

export const StampBadge = forwardRef<HTMLSpanElement, StampBadgeProps>(
  ({ className, type, customText, rotation = -1, size = "md", children, ...props }, ref) => {
    const text = type === "custom" ? customText : stampTexts[type] || customText;
    const baseRotation = rotation + (Math.random() * 2 - 1); // Slight random variation

    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center gap-1.5 font-label font-medium",
          "border-2 dashed",
          "rounded-[0.375rem]",
          "transition-all duration-200",
          "hover:rotate-0 hover:scale-[1.02] hover:shadow-stamp",
          stampClasses[type],
          sizeClasses[size],
          className
        )}
        style={{ transform: `rotate(${baseRotation}deg)` } as React.CSSProperties}
        {...props}
      >
        {children || text}
      </span>
    );
  }
);

StampBadge.displayName = "StampBadge";