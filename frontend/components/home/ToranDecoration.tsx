"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface ToranDecorationProps {
  className?: string;
}

/**
 * Traditional Indian mango-leaf and marigold Toran banner
 * Displayed at the top of the page without obscuring navigation
 */
export const ToranDecoration = forwardRef<HTMLDivElement, ToranDecorationProps>(
  ({ className, ...props }, ref) => {
    const units = Array.from({ length: 12 });

    return (
      <div
        ref={ref}
        className={cn(
          "w-full overflow-hidden bg-gradient-to-b from-[#EFE4CC] via-[#F5ECD8]/80 to-transparent border-b border-gold/25 select-none pointer-events-none",
          className
        )}
        aria-hidden="true"
        {...props}
      >
        <div className="w-full max-w-[1440px] mx-auto px-1">
          <svg
            viewBox="0 0 1200 44"
            className="w-full h-9 sm:h-11 md:h-12 block"
            preserveAspectRatio="xMidYMin slice"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Gold braided top cord */}
            <path
              d="M0 4 Q150 10 300 4 Q450 10 600 4 Q750 10 900 4 Q1050 10 1200 4"
              stroke="#B58A43"
              strokeWidth="2.5"
              fill="none"
            />
            {units.map((_, idx) => {
              const x = idx * 100 + 50;
              return (
                <g key={idx} transform={`translate(${x}, 4)`}>
                  {/* Scalloped gold string */}
                  <path
                    d="M-50 2 Q-25 14 0 6 Q25 14 50 2"
                    stroke="#C59A4E"
                    strokeWidth="1.4"
                    fill="none"
                    opacity="0.8"
                  />
                  {/* Left & Right Mango Leaves */}
                  <path
                    d="M-26 6 C-34 15 -30 27 -21 32 C-17 24 -18 14 -26 6 Z"
                    fill="#4F6F3A"
                    stroke="#3C582A"
                    strokeWidth="0.7"
                  />
                  <path
                    d="M-26 8 C-25 17 -23 24 -21 30"
                    stroke="#8BB06B"
                    strokeWidth="0.8"
                    opacity="0.7"
                  />
                  <path
                    d="M26 6 C34 15 30 27 21 32 C17 24 18 14 26 6 Z"
                    fill="#5E8145"
                    stroke="#3C582A"
                    strokeWidth="0.7"
                  />
                  <path
                    d="M26 8 C25 17 23 24 21 30"
                    stroke="#8BB06B"
                    strokeWidth="0.8"
                    opacity="0.7"
                  />
                  {/* Small side marigold buds */}
                  <circle cx="-46" cy="10" r="4.5" fill="#E8A317" />
                  <circle cx="-46" cy="10" r="2" fill="#B5523B" />
                  {/* Central hanging marigold blossom */}
                  <line x1="0" y1="6" x2="0" y2="17" stroke="#B58A43" strokeWidth="1.2" />
                  <circle cx="0" cy="23" r="10.5" fill="#E8A317" />
                  <circle cx="0" cy="23" r="7.5" fill="#F5B82E" />
                  <circle cx="0" cy="23" r="4" fill="#D97706" />
                  <circle cx="0" cy="23" r="1.8" fill="#A75B42" />
                  {/* Kumkum tassel tip */}
                  <circle cx="0" cy="36" r="2.2" fill="#C0392B" />
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  }
);

ToranDecoration.displayName = "ToranDecoration";

export const ToranBanner = ToranDecoration;

/**
 * Small decorative toran for section headers
 */
export const MiniToran = ({ className }: { className?: string }) => (
  <div
    className={cn(
      "w-full h-8 md:h-10",
      "bg-[url('/motifs/toran.svg')] bg-center bg-contain bg-no-repeat",
      "opacity-60",
      className
    )}
    aria-hidden="true"
  />
);
