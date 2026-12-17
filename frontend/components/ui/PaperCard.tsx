"use client";

import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";
import { StampBadge } from "./StampBadge";

export interface PaperCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "notice" | "jar" | "flat";
  hover?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
  uneven?: boolean;
}

const paddingClasses = {
  none: "",
  sm: "p-3",
  md: "p-4 md:p-6",
  lg: "p-6 md:p-8",
};

const variantClasses = {
  default: "card-paper",
  notice: "card-paper relative",
  jar: "card-paper aspect-jar",
  flat: "bg-paper-white border border-border/50",
};

export const PaperCard = forwardRef<HTMLDivElement, PaperCardProps>(
  ({ className, variant = "default", hover = true, padding = "md", uneven = true, children, ...props }, ref) => {
    const hoverStyles = hover
      ? "transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1"
      : "";

    const borderRadius = uneven
      ? "rounded-[0.75rem_1rem_0.5rem_0.75rem]" // tl tr br bl - uneven
      : "rounded-xl";

    return (
      <div
        ref={ref}
        className={cn(
          variantClasses[variant],
          borderRadius,
          paddingClasses[padding],
          hoverStyles,
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

PaperCard.displayName = "PaperCard";

/* Notice Card - for Suchna Patta */
export interface NoticeCardProps extends HTMLAttributes<HTMLDivElement> {
  stampDate: string;
  daysLeft: number;
  stampType?: "gazetted" | "mandatory" | "voluntary";
  pinned?: boolean;
}

export const NoticeCard = forwardRef<HTMLDivElement, NoticeCardProps>(
  ({ className, stampDate, daysLeft, stampType = "gazetted", pinned = true, children, ...props }, ref) => {
    const isUrgent = daysLeft <= 30;
    const daysColor = isUrgent ? "text-kumkum" : "text-terracotta";

    return (
      <div
        ref={ref}
        className={cn(
          "card-paper relative",
          "rounded-[0.75rem_1rem_0.5rem_0.75rem]",
          "p-4 md:p-6",
          "transition-all duration-300",
          "hover:shadow-card-hover hover:-translate-y-1",
          className
        )}
        {...props}
      >
        {/* Pushpin */}
        {pinned && (
          <div className="pushpin" aria-hidden="true" />
        )}

        {/* Stamp */}
        <div className="absolute -top-3 right-3 md:-top-4 md:right-4 animate-stamp">
          <StampBadge type={stampType} size="sm" rotation={2} />
        </div>

        {/* Date badge */}
        <div className="absolute -top-3 left-3 md:-top-4 md:left-4">
          <span className="badge-stamp badge-stamp-gazetted text-[10px] px-2 py-0.5">
            {stampDate}
          </span>
        </div>

        {/* Days left indicator */}
        <div className={`absolute -bottom-3 right-3 md:-bottom-4 md:right-4 ${daysColor} font-label text-xs font-medium`}>
          {daysLeft > 0 ? `${daysLeft} days left` : "Expired"}
        </div>

        <div className="pt-2">
          {children}
        </div>
      </div>
    );
  }
);

NoticeCard.displayName = "NoticeCard";