"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import type { TranslationKey } from "@/lib/i18n/translations";
import { WarliIllustration, InlineWarli } from "@/components/ui";

export interface DukaanTileData {
  id: string;
  href: string;
  titleKey: TranslationKey;
  subtitleKey: TranslationKey;
  jarLabelKey: TranslationKey;
  icon: string;
  color: "turmeric" | "terracotta" | "leaf" | "indigo";
  lidColor: string;
  external?: boolean;
}

const TILES: DukaanTileData[] = [
  {
    id: "standards",
    href: "/standards",
    titleKey: "dukaan.standards.title",
    subtitleKey: "dukaan.standards.desc",
    jarLabelKey: "dukaan.standards.badge",
    icon: "standard",
    color: "turmeric",
    lidColor: "bg-gold border-gold-hover",
  },
  {
    id: "qcos",
    href: "/qcos",
    titleKey: "dukaan.qcos.title",
    subtitleKey: "dukaan.qcos.desc",
    jarLabelKey: "dukaan.qcos.badge",
    icon: "certificate",
    color: "terracotta",
    lidColor: "bg-terracotta border-terracotta-hover",
  },
  {
    id: "labs",
    href: "/labs",
    titleKey: "dukaan.labs.title",
    subtitleKey: "dukaan.labs.desc",
    jarLabelKey: "dukaan.labs.badge",
    icon: "lab",
    color: "leaf",
    lidColor: "bg-leaf border-leaf-hover",
  },
];

export interface DukaanTilesProps {
  className?: string;
  onTileClick?: (tile: DukaanTileData) => void;
}

export const DukaanTiles = ({ className, onTileClick }: DukaanTilesProps) => {
  const { t } = useLanguage();
  return (
    <div className={cn("max-w-5xl mx-auto", className)}>
      <div className="text-center mb-6">
        <span className="section-label inline-block">{t("dukaan.sectionTitle")}</span>
      </div>

      {/* Illustrated Jars & Boxes sitting on the Dukaan Shelf */}
      <div
        className="dukaan-tiles grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6 px-2 sm:px-4 items-end"
        role="list"
        aria-label={t("home.dukaanTitle")}
      >
        {TILES.map((tile) => (
          <article
            key={tile.id}
            className="dukaan-tile relative group flex flex-col"
            role="listitem"
          >
            {/* Traditional Shop Jar / Tin Lid */}
            <div className="mx-auto w-2/3 h-4 rounded-t-lg border-b-2 shadow-sm transition-transform duration-300 group-hover:-translate-y-1 flex items-center justify-center bg-gradient-to-b from-amber-700/85 to-amber-900/90 border-amber-950/30">
              <span className="w-8 h-1 rounded-full bg-gold-light/70" />
            </div>

            {/* Jar / Box Body */}
            <div className="card-paper p-5 md:p-6 flex-1 flex flex-col items-center text-center rounded-t-md border-t-2 border-gold/40">
              {/* Handwritten-style shop label */}
              <span className="inline-block font-label text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded bg-gold-pale text-navy border border-gold-light mb-3">
                {t(tile.jarLabelKey)}
              </span>

              <WarliIllustration
                scene={tile.icon as any}
                size="lg"
                color={tile.color}
                className="dukaan-tile-icon mb-3"
                title={t(tile.titleKey)}
              />

              <h3 className="dukaan-tile-title font-heading text-xl md:text-2xl text-foreground mb-1.5">
                {t(tile.titleKey)}
              </h3>

              <p className="dukaan-tile-subtitle font-body text-sm sm:text-base text-text-secondary mb-5 flex-1">
                {t(tile.subtitleKey)}
              </p>

              <Link
                href={tile.href}
                onClick={(e) => {
                  if (onTileClick) {
                    e.preventDefault();
                    onTileClick(tile);
                  }
                }}
                className="btn-primary text-sm px-5 py-2.5 min-h-[42px] no-underline inline-flex items-center gap-2"
              >
                <span>{t("dukaan.explore")}</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>

              {/* Decorative corner */}
              <div className="absolute bottom-3 right-3 opacity-20 pointer-events-none">
                <InlineWarli scene={tile.icon as any} size={22} color={tile.color} />
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Wooden Shelf Plank Underneath the Jars & Boxes */}
      <div className="px-0 sm:px-2 -mt-0.5" aria-hidden="true">
        <div className="dukaan-shelf-plank" />
        {/* Wooden shelf brackets */}
        <div className="flex justify-between px-8 sm:px-16">
          <div className="w-4 h-3 bg-[#5A3516] rounded-b shadow" />
          <div className="w-4 h-3 bg-[#5A3516] rounded-b shadow hidden sm:block" />
          <div className="w-4 h-3 bg-[#5A3516] rounded-b shadow" />
        </div>
      </div>
    </div>
  );
};

DukaanTiles.displayName = "DukaanTiles";
