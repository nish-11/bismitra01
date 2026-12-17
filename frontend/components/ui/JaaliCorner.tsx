"use client";

import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface JaaliCornerProps extends HTMLAttributes<HTMLDivElement> {
  position?: "all" | "top" | "bottom" | "top-left" | "top-right" | "bottom-left" | "bottom-right";
  opacity?: number;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "w-8 h-8",
  md: "w-12 h-12",
  lg: "w-16 h-16",
};

export const JaaliCorner = forwardRef<HTMLDivElement, JaaliCornerProps>(
  ({ className, position = "all", opacity = 0.4, size = "md", children, ...props }, ref) => {
    const corners = {
      all: ["top-left", "top-right", "bottom-left", "bottom-right"],
      top: ["top-left", "top-right"],
      bottom: ["bottom-left", "bottom-right"],
      "top-left": ["top-left"],
      "top-right": ["top-right"],
      "bottom-left": ["bottom-left"],
      "bottom-right": ["bottom-right"],
    };

    const selectedCorners = corners[position];

    return (
      <div
        ref={ref}
        className={cn("relative", className)}
        {...props}
      >
        {selectedCorners.map((corner) => (
          <div
            key={corner}
            className={cn(
              "absolute pointer-events-none",
              sizeClasses[size],
              "bg-center bg-no-repeat",
              "opacity-0 transition-opacity duration-300",
              "hover:opacity-100",
              {
                "top-0 left-0 rotate-0": corner === "top-left",
                "top-0 right-0 rotate-90": corner === "top-right",
                "bottom-0 left-0 rotate-270": corner === "bottom-left",
                "bottom-0 right-0 rotate-180": corner === "bottom-right",
              }
            )}
            style={{
              backgroundImage: "url('/motifs/jaali-corner.svg')",
              opacity,
            } as React.CSSProperties}
            aria-hidden="true"
          />
        ))}
        {children}
      </div>
    );
  }
);

JaaliCorner.displayName = "JaaliCorner";

/* Jaali Border - for containers */
export interface JaaliBorderProps extends HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  thickness?: "thin" | "medium" | "thick";
}

export const JaaliBorder = forwardRef<HTMLDivElement, JaaliBorderProps>(
  ({ className, children, thickness = "medium", ...props }, ref) => {
    const thicknessClasses = {
      thin: "border-[1px]",
      medium: "border-[2px]",
      thick: "border-[3px]",
    };

    return (
      <div
        ref={ref}
        className={cn(
          "relative",
          "border-border/30",
          thicknessClasses[thickness],
          "rounded-xl",
          "overflow-hidden",
          className
        )}
        {...props}
      >
        {/* Top border */}
        <div
          className="absolute top-0 left-0 right-0 h-[1px] bg-center bg-repeat-x"
          style={{ backgroundImage: "url('/motifs/jaali-pattern.svg')" }}
          aria-hidden="true"
        />
        {/* Bottom border */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[1px] bg-center bg-repeat-x"
          style={{ backgroundImage: "url('/motifs/jaali-pattern.svg')" }}
          aria-hidden="true"
        />
        {/* Left border */}
        <div
          className="absolute left-0 top-0 bottom-0 w-[1px] bg-center bg-repeat-y"
          style={{ backgroundImage: "url('/motifs/jaali-pattern.svg')" }}
          aria-hidden="true"
        />
        {/* Right border */}
        <div
          className="absolute right-0 top-0 bottom-0 w-[1px] bg-center bg-repeat-y"
          style={{ backgroundImage: "url('/motifs/jaali-pattern.svg')" }}
          aria-hidden="true"
        />
        <div className="relative p-4 md:p-6">
          {children}
        </div>
      </div>
    );
  }
);

JaaliBorder.displayName = "JaaliBorder";