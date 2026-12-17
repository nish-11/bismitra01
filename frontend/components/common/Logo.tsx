"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface LogoProps {
  variant?: "full" | "icon" | "wordmark";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizeClasses = {
  sm: { icon: 24, text: "text-lg", gap: "gap-1.5" },
  md: { icon: 32, text: "text-xl", gap: "gap-2" },
  lg: { icon: 40, text: "text-2xl", gap: "gap-2.5" },
  xl: { icon: 48, text: "text-3xl", gap: "gap-3" },
};

export const Logo = forwardRef<HTMLSpanElement, LogoProps>(
  ({ className, variant = "full", size = "md", ...props }, ref) => {
    const sizes = sizeClasses[size];

    if (variant === "icon") {
      return (
        <span
          ref={ref}
          className={cn("inline-flex items-center justify-center", className)}
          {...props}
        >
          <svg
            width={sizes.icon}
            height={sizes.icon}
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="text-gold"
          >
            {/* Diya base */}
            <path
              d="M16 28C19.3137 28 22 25.3137 22 22C22 18.6863 19.3137 16 16 16C12.6863 16 10 18.6863 10 22C10 25.3137 12.6863 28 16 28Z"
              fill="currentColor"
            />
            {/* Diya flame */}
            <path
              d="M16 14C15.4477 14 15 13.5523 15 13C15 11.3431 16.3431 10 18 10C19.6569 10 21 11.3431 21 13C21 13.5523 20.5523 14 20 14H16Z"
              fill="#A75B42"
            />
            <path
              d="M16 10C14.8954 10 14 10.8954 14 12C14 13.1046 14.8954 14 16 14H20C20 12.3431 18.6569 11 17 11C15.3431 11 14 12.3431 14 14H10C10 10.6863 12.6863 8 16 8C19.3137 8 22 10.6863 22 14H18C18 11.7909 16.2091 10 14 10H16Z"
              fill="#FBF8EF"
            />
            {/* Tick mark */}
            <path
              d="M8 16L13 21L24 10"
              stroke="#17294B"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      );
    }

    if (variant === "wordmark") {
      return (
        <span
          ref={ref}
          className={cn("font-heading font-medium", sizes.text, className)}
          {...props}
        >
          BIS-mitra
        </span>
      );
    }

    return (
      <span
        ref={ref}
        className={cn("inline-flex items-center", sizes.gap, className)}
        {...props}
      >
        <svg
          width={sizes.icon}
          height={sizes.icon}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="text-gold"
        >
          {/* Diya base */}
          <path
            d="M16 28C19.3137 28 22 25.3137 22 22C22 18.6863 19.3137 16 16 16C12.6863 16 10 18.6863 10 22C10 25.3137 12.6863 28 16 28Z"
            fill="currentColor"
          />
          {/* Diya flame */}
          <path
            d="M16 14C15.4477 14 15 13.5523 15 13C15 11.3431 16.3431 10 18 10C19.6569 10 21 11.3431 21 13C21 13.5523 20.5523 14 20 14H16Z"
            fill="#A75B42"
          />
          <path
            d="M16 10C14.8954 10 14 10.8954 14 12C14 13.1046 14.8954 14 16 14H20C20 12.3431 18.6569 11 17 11C15.3431 11 14 12.3431 14 14H10C10 10.6863 12.6863 8 16 8C19.3137 8 22 10.6863 22 14H18C18 11.7909 16.2091 10 14 10H16Z"
            fill="#FBF8EF"
          />
          {/* Tick mark */}
          <path
            d="M8 16L13 21L24 10"
            stroke="#17294B"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="font-heading font-medium text-foreground whitespace-nowrap">
          BIS-mitra
        </span>
      </span>
    );
  }
);

Logo.displayName = "Logo";

/* Diya + Tick mark logo for favicon/app icon */
export const DiyaLogo = ({ size = 32, className }: { size?: number; className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Diya base */}
    <path
      d="M16 28C19.3137 28 22 25.3137 22 22C22 18.6863 19.3137 16 16 16C12.6863 16 10 18.6863 10 22C10 25.3137 12.6863 28 16 28Z"
      fill="#B58A43"
    />
    {/* Diya flame */}
    <path
      d="M16 14C15.4477 14 15 13.5523 15 13C15 11.3431 16.3431 10 18 10C19.6569 10 21 11.3431 21 13C21 13.5523 20.5523 14 20 14H16Z"
      fill="#A75B42"
    />
    <path
      d="M16 10C14.8954 10 14 10.8954 14 12C14 13.1046 14.8954 14 16 14H20C20 12.3431 18.6569 11 17 11C15.3431 11 14 12.3431 14 14H10C10 10.6863 12.6863 8 16 8C19.3137 8 22 10.6863 22 14H18C18 11.7909 16.2091 10 14 10H16Z"
      fill="#FBF8EF"
    />
    {/* Tick mark */}
    <path
      d="M8 16L13 21L24 10"
      stroke="#17294B"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);