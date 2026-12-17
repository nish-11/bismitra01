"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";

export interface CategoryBrowseProps {
  className?: string;
}

const CATEGORIES = [
  {
    id: "electrical",
    name: "Electrical Appliances",
    icon: (
      <svg className="w-10 h-10 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
      </svg>
    ),
    count: "42 standards",
    href: "/standards?category=electrical",
  },
  {
    id: "pressure-cookers",
    name: "Pressure Cookers",
    icon: (
      <svg className="w-10 h-10 text-terracotta" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
      </svg>
    ),
    count: "IS 2347",
    href: "/standards?category=pressure-cookers",
  },
  {
    id: "helmets",
    name: "Two-Wheeler Helmets",
    icon: (
      <svg className="w-10 h-10 text-navy" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14l9-5-9-5-9 5 9 5z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
      </svg>
    ),
    count: "IS 4151",
    href: "/standards?category=helmets",
  },
  {
    id: "cement",
    name: "Cement",
    icon: (
      <svg className="w-10 h-10 text-[var(--color-leaf)]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    ),
    count: "IS 269, 1489, 455",
    href: "/standards?category=cement",
  },
  {
    id: "food",
    name: "Food Products",
    icon: (
      <svg className="w-10 h-10 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253v-13Z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    count: "50+ standards",
    href: "/standards?category=food",
  },
  {
    id: "water",
    name: "Drinking Water",
    icon: (
      <svg className="w-10 h-10 text-navy" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 2v2m0 16v2M4.93 4.93l1.414 1.414m11.314 11.314l1.414 1.414M2 12h2m16 0h2M4.93 19.07l1.414-1.414m11.314-11.314l1.414-1.414" />
      </svg>
    ),
    count: "IS 14543, 13428",
    href: "/standards?category=water",
  },
  {
    id: "toys",
    name: "Toys",
    icon: (
      <svg className="w-10 h-10 text-terracotta" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
    count: "IS 9873 series",
    href: "/standards?category=toys",
  },
  {
    id: "electronics",
    name: "Electronics",
    icon: (
      <svg className="w-10 h-10 text-[var(--color-leaf)]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10M4 7h16M4 7a2 2 0 012-2h8a2 2 0 012 2v0M8 7h8M8 7a2 2 0 012-2h4a2 2 0 012 2m0 0v3a2 2 0 01-2 2h-4a2 2 0 01-2-2V7" />
      </svg>
    ),
    count: "IS 13252, 616, 302",
    href: "/standards?category=electronics",
  },
];

export const CategoryBrowse = ({ className }: CategoryBrowseProps) => {
  return (
    <section
      className={cn("section-heritage", className)}
      aria-labelledby="categories-heading"
    >
      {/* Subtle paisley motif */}
      <div className="absolute inset-0 paisley-motif opacity-5" aria-hidden="true" />

      <div className="container-heritage relative z-10">
        <div className="text-center mb-12 md:mb-16">
          <span className="section-label">Product Categories</span>
          <h2 id="categories-heading" className="section-heading">
            Browse by product category
          </h2>
          <p className="section-description mx-auto mt-4">
            Explore standards, QCOs, and testing requirements for common product categories.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {CATEGORIES.map((category, i) => (
            <article
              key={category.id}
              className={cn(
                "card-heritage p-6 text-center group animate-slide-up",
                "hover:border-gold-light hover:shadow-card-hover transition-all duration-300"
              )}
              style={{ animationDelay: `${i * 80}ms` } as React.CSSProperties}
            >
              <Link href={category.href} className="block">
                {/* Icon */}
                <div className="mb-4" aria-hidden="true">
                  {category.icon}
                </div>

                {/* Name */}
                <h3 className="font-heading text-lg font-medium text-foreground mb-1 group-hover:text-gold transition-colors">
                  {category.name}
                </h3>

                {/* Standard count */}
                <p className="font-body text-sm text-text-secondary mb-4">
                  {category.count}
                </p>

                {/* Arrow */}
                <div className="inline-flex items-center gap-1 font-label text-sm text-gold opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200">
                  <span>Explore</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </div>
              </Link>
            </article>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link
            href="/standards"
            className="btn-outline text-base px-8 py-3"
          >
            View all categories →
          </Link>
        </div>
      </div>
    </section>
  );
};

CategoryBrowse.displayName = "CategoryBrowse";