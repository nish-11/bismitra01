"use client";

import { forwardRef, ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "terracotta" | "leaf" | "outline" | "ghost" | "stamp";
  size?: "sm" | "md" | "lg" | "icon";
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, children, ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center gap-2 font-label font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";

    const variants = {
      primary: "bg-navy text-white hover:bg-navy-hover active:bg-navy-light shadow-[0_2px_8px_rgba(23,41,75,0.2)]",
      secondary: "bg-gold text-white hover:bg-gold-hover active:bg-gold/90 shadow-[0_2px_8px_rgba(181,138,67,0.2)]",
      terracotta: "bg-terracotta text-white hover:bg-terracotta-hover active:bg-terracotta-hover/90",
      leaf: "bg-leaf text-white hover:bg-leaf-hover active:bg-leaf-hover/90",
      outline: "border-2 border-border bg-transparent hover:bg-gold-pale hover:border-gold text-text-primary",
      ghost: "bg-transparent hover:bg-gold-pale text-text-primary",
      stamp: "badge-stamp px-3 py-1.5 text-xs",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-sm min-h-[40px] min-w-[40px]",
      md: "px-4 py-2.5 text-base min-h-[44px] min-w-[44px]",
      lg: "px-6 py-3 text-lg min-h-[48px] min-w-[48px]",
      icon: "p-2.5 min-h-[44px] min-w-[44px]",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";