"use client";

import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "text" | "title" | "card" | "avatar" | "button" | "jar" | "table-row";
  lines?: number;
  width?: string | number;
  height?: string | number;
}

const variantStyles = {
  text: "h-4 w-full",
  title: "h-6 w-1/2",
  card: "card-paper p-6",
  avatar: "w-10 h-10 rounded-full",
  button: "h-10 w-24 rounded-lg",
  jar: "card-paper aspect-jar",
  "table-row": "h-12 w-full",
};

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, variant = "text", lines = 1, width, height, ...props }, ref) => {
    const baseStyle = variantStyles[variant];

    if (variant === "text" && lines > 1) {
      return (
        <div
          ref={ref}
          className={cn("space-y-2", className)}
          {...props}
        >
          {Array.from({ length: lines }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "skeleton animate-pulse rounded",
                i === lines - 1 ? "w-3/4" : "w-full",
                baseStyle
              )}
              style={{ width } as React.CSSProperties}
            />
          ))}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(
          "skeleton animate-pulse rounded",
          baseStyle,
          className
        )}
        style={{ width, height } as React.CSSProperties}
        {...props}
      />
    );
  }
);

Skeleton.displayName = "Skeleton";

/* Skeleton Card for loading states */
export interface SkeletonCardProps extends HTMLAttributes<HTMLDivElement> {
  showImage?: boolean;
  showTitle?: boolean;
  showDescription?: boolean;
  lines?: number;
}

export const SkeletonCard = forwardRef<HTMLDivElement, SkeletonCardProps>(
  ({ className, showImage = true, showTitle = true, showDescription = true, lines = 3, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn("card-paper p-6 animate-pulse space-y-4", className)}
        {...props}
      >
        {showImage && (
          <div className="skeleton aspect-video rounded-lg" />
        )}
        {showTitle && <div className="skeleton h-6 w-1/2 rounded" />}
        {showDescription && (
          <div className="space-y-2">
            {Array.from({ length: lines }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "skeleton h-4 rounded",
                  i === lines - 1 ? "w-3/4" : "w-full"
                )}
              />
            ))}
          </div>
        )}
      </div>
    );
  }
);

SkeletonCard.displayName = "SkeletonCard";

/* Skeleton for chat messages */
export const SkeletonMessage = ({ isUser = false }: { isUser?: boolean }) => (
  <div className={cn("flex gap-3 animate-pulse", isUser && "justify-end")}>
    {!isUser && <div className="skeleton w-8 h-8 rounded-full" />}
    <div className="flex-1 max-w-md space-y-2">
      <div className="skeleton h-4 w-1/3 rounded" />
      <div className="skeleton h-4 w-full rounded" />
      <div className="skeleton h-4 w-3/4 rounded" />
    </div>
  </div>
);

/* Skeleton for Dukaan tiles */
export const SkeletonDukaanTile = () => (
  <div className="card-paper p-6 md:p-8 animate-pulse space-y-4 text-center min-h-[280px]">
    <div className="skeleton w-20 h-20 mx-auto rounded-full" />
    <div className="skeleton h-6 w-1/2 mx-auto rounded" />
    <div className="skeleton h-4 w-3/4 mx-auto rounded" />
    <div className="skeleton h-4 w-1/2 mx-auto rounded" />
  </div>
);

/* Skeleton for notice board cards */
export const SkeletonNoticeCard = () => (
  <div className="card-paper p-4 md:p-6 animate-pulse space-y-3 min-w-[280px] flex-shrink-0">
    <div className="flex justify-between">
      <div className="skeleton h-5 w-20 rounded" />
      <div className="skeleton h-5 w-16 rounded" />
    </div>
    <div className="skeleton h-4 w-full rounded" />
    <div className="skeleton h-4 w-3/4 rounded" />
    <div className="skeleton h-4 w-1/2 rounded" />
  </div>
);

/* Skeleton for table rows */
export const SkeletonTableRow = ({ columns = 5 }: { columns?: number }) => (
  <tr className="animate-pulse">
    {Array.from({ length: columns }).map((_, i) => (
      <td key={i} className="p-3">
        <div className="skeleton h-4 w-full rounded" />
      </td>
    ))}
  </tr>
);