"use client";

import { HTMLAttributes, forwardRef, useState, useRef, useEffect, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { createPortal } from "react-dom";

export interface TooltipProps extends Omit<HTMLAttributes<HTMLDivElement>, "content" | "ref"> {
  content: ReactNode;
  children: ReactNode;
  position?: "top" | "bottom" | "left" | "right";
  offset?: number;
  delay?: number;
  showArrow?: boolean;
}

export const Tooltip = ({
  className,
  content,
  children,
  position = "top",
  offset = 8,
  delay = 200,
  showArrow = true,
  ...props
}: TooltipProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
    const tooltipRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLDivElement>(null);
    const timeoutRef = useRef<NodeJS.Timeout>();

    const updatePosition = () => {
      if (!triggerRef.current || !tooltipRef.current) return;

      const triggerRect = triggerRef.current.getBoundingClientRect();
      const tooltipRect = tooltipRef.current.getBoundingClientRect();
      const scrollX = window.scrollX;
      const scrollY = window.scrollY;

      let top = 0;
      let left = 0;

      switch (position) {
        case "top":
          top = triggerRect.top + scrollY - tooltipRect.height - offset;
          left = triggerRect.left + scrollX + (triggerRect.width - tooltipRect.width) / 2;
          break;
        case "bottom":
          top = triggerRect.bottom + scrollY + offset;
          left = triggerRect.left + scrollX + (triggerRect.width - tooltipRect.width) / 2;
          break;
        case "left":
          top = triggerRect.top + scrollY + (triggerRect.height - tooltipRect.height) / 2;
          left = triggerRect.left + scrollX - tooltipRect.width - offset;
          break;
        case "right":
          top = triggerRect.top + scrollY + (triggerRect.height - tooltipRect.height) / 2;
          left = triggerRect.right + scrollX + offset;
          break;
      }

      setTooltipPosition({ top, left });
    };

    const showTooltip = () => {
      timeoutRef.current = setTimeout(() => {
        setIsOpen(true);
        requestAnimationFrame(updatePosition);
      }, delay);
    };

    const hideTooltip = () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setIsOpen(false);
    };

    useEffect(() => {
      if (isOpen) {
        updatePosition();
        window.addEventListener("scroll", updatePosition, { passive: true });
        window.addEventListener("resize", updatePosition);
      }
      return () => {
        window.removeEventListener("scroll", updatePosition);
        window.removeEventListener("resize", updatePosition);
      };
    }, [isOpen, position, offset]);

    const triggerProps = {
      ref: triggerRef,
      onMouseEnter: showTooltip,
      onMouseLeave: hideTooltip,
      onFocus: showTooltip,
      onBlur: hideTooltip,
      onTouchStart: showTooltip,
      onTouchEnd: hideTooltip,
    };

    if (!isOpen) {
      return (
        <div {...triggerProps} {...props}>
          {children}
        </div>
      );
    }

    const tooltipContent = (
      <div
        ref={tooltipRef}
        role="tooltip"
        id="tooltip-content"
        className={cn(
          "tooltip absolute z-50 px-3 py-2 text-xs font-label text-paper-white bg-indigo rounded-lg shadow-card",
          "animate-fade-in",
          "pointer-events-none",
          className
        )}
        style={{ top: tooltipPosition.top, left: tooltipPosition.left } as React.CSSProperties}
      >
        {content}
        {showArrow && (
          <div
            className={cn(
              "tooltip-arrow absolute w-0 h-0 border-4 border-transparent",
              position === "top" && "bottom-full left-1/2 -translate-x-1/2 border-b-indigo",
              position === "bottom" && "top-full left-1/2 -translate-x-1/2 border-t-indigo",
              position === "left" && "left-full top-1/2 -translate-y-1/2 border-l-indigo",
              position === "right" && "right-full top-1/2 -translate-y-1/2 border-r-indigo",
            )}
            aria-hidden="true"
          />
        )}
      </div>
    );

    return createPortal(
      <>
        <div {...triggerProps} {...props}>
          {children}
        </div>
        {tooltipContent}
      </>,
      document.body
    );
  };

Tooltip.displayName = "Tooltip";

/* Simple tooltip without portal - for inline use */
export interface SimpleTooltipProps extends HTMLAttributes<HTMLSpanElement> {
  label: string;
  children: ReactNode;
  position?: "top" | "bottom";
}

export const SimpleTooltip = forwardRef<HTMLSpanElement, SimpleTooltipProps>(
  ({ className, label, children, position = "top", ...props }: SimpleTooltipProps, ref) => {
    const [isHovered, setIsHovered] = useState(false);

    return (
      <span
        ref={ref}
        className={cn("relative inline-flex", className)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setIsHovered(true)}
        onBlur={() => setIsHovered(false)}
        {...props}
      >
        {children}
        {isHovered && (
          <div
            className={cn(
              "absolute z-50 px-2 py-1 text-[11px] font-label text-paper-white bg-indigo rounded shadow-card",
              "whitespace-nowrap animate-fade-in",
              position === "top" && "bottom-full left-1/2 -translate-x-1/2 mb-1",
              position === "bottom" && "top-full left-1/2 -translate-x-1/2 mt-1",
            )}
            role="tooltip"
          >
            {label}
            <div
              className={cn(
                "absolute w-0 h-0 border-3 border-transparent",
                position === "top" && "top-full left-1/2 -translate-x-1/2 border-t-indigo",
                position === "bottom" && "bottom-full left-1/2 -translate-x-1/2 border-b-indigo",
              )}
              aria-hidden="true"
            />
          </div>
        )}
      </span>
    );
  }
);

SimpleTooltip.displayName = "SimpleTooltip";