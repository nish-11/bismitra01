"use client";

import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface DividerProps extends HTMLAttributes<HTMLHRElement> {
  variant?: "default" | "kolam" | "kolam-subtle" | "vertical";
  orientation?: "horizontal" | "vertical";
}

export const Divider = forwardRef<HTMLHRElement, DividerProps>(
  ({ className, variant = "default", orientation = "horizontal", ...props }, ref) => {
    const variants = {
      default: "w-full border-t border-border/50 my-6",
      kolam: "divider-kolam",
      "kolam-subtle": "divider-kolam-subtle",
      vertical: "h-full border-l border-border/50 mx-6",
    };

    if (orientation === "vertical") {
      return (
        <div
          ref={ref}
          role="separator"
          aria-orientation="vertical"
          className={cn(variants.vertical, className)}
          {...props}
        />
      );
    }

    return (
      <hr
        ref={ref}
        role="separator"
        aria-orientation="horizontal"
        className={cn(variants[variant], className)}
        {...props}
      />
    );
  }
);

Divider.displayName = "Divider";