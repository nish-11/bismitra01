"use client";

import { forwardRef } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button, InlineWarli } from "@/components/ui";
import { Logo } from "@/components/common/Logo";
import { PersonaSelector } from "@/components/common/PersonaSelector";
import { LanguageSelector, SupportedLanguageCode } from "@/components/common/LanguageSelector";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  persona: "msme" | "consumer" | "student";
  onPersonaChange: (persona: "msme" | "consumer" | "student") => void;
  language: SupportedLanguageCode;
  onLanguageChange: (lang: SupportedLanguageCode) => void;
  className?: string;
}

export const Sidebar = forwardRef<HTMLElement, SidebarProps>(
  ({ className, isOpen, onClose, persona, onPersonaChange, language, onLanguageChange }, ref) => {
    if (!isOpen) return null;

    return (
      <div className="hidden lg:block fixed inset-0 z-50">
        {/* Overlay */}
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
          onClick={onClose}
          aria-hidden="true"
        />

        <aside
          ref={ref}
          className={cn(
            "fixed left-0 top-0 h-full w-80 bg-paper-white border-r border-border",
            "shadow-card-elevated z-50 flex flex-col animate-slide-in",
            className
          )}
          aria-label="साइडबार"
        >
          {/* Header */}
          <div className="p-4 border-b border-border/60 flex items-center justify-between bg-parchment/70">
            <Logo variant="full" size="md" />
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              aria-label="साइडबार बंद करें"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {/* Persona Selector */}
            <div className="space-y-3">
              <h3 className="font-label text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                प्रयोक्ता प्रकार / Persona
              </h3>
              <PersonaSelector
                value={persona}
                onChange={onPersonaChange}
                variant="cards"
              />
            </div>

            {/* Language Selector */}
            <div className="space-y-3">
              <h3 className="font-label text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                भाषा / Language
              </h3>
              <LanguageSelector
                value={language}
                onChange={onLanguageChange}
                variant="list"
                showEnglish={true}
              />
            </div>

            {/* Quick Links */}
            <div className="space-y-3 pt-4 border-t border-border/50">
              <h3 className="font-label text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                त्वरित लिंक / Quick Links
              </h3>
              <nav className="space-y-1.5" aria-label="त्वरित लिंक">
                {[
                  { href: "/assistant", label: "सहायक / AI Assistant", icon: "question" },
                  { href: "/standards", label: "मानक खोजें / Standards", icon: "standard" },
                  { href: "/qcos", label: "गुणवत्ता नियंत्रण आदेश / QCOs", icon: "certificate" },
                  { href: "/labs", label: "प्रयोगशालाएँ / Testing Labs", icon: "lab" },
                  { href: "/about", label: "हमारे बारे में / About", icon: "office" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onClose}
                    className="flex items-center gap-3 px-3 py-2.5 font-body text-sm text-foreground/80 hover:text-primary hover:bg-turmeric-pale rounded-lg transition-colors no-underline"
                  >
                    <InlineWarli scene={link.icon as any} size={16} color="muted" />
                    <span>{link.label}</span>
                  </Link>
                ))}
              </nav>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-border/50 space-y-2 bg-parchment/40">
            <p className="font-body text-xs text-muted-foreground">
              डेटा स्रोत: BIS पोर्टल, मानकऑनलाइन, BIS केयर
            </p>
            <a
              href="https://www.bis.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="font-body text-xs text-primary hover:underline block"
            >
              आधिकारिक वेबसाइट: bis.gov.in
            </a>
            <p className="font-label text-[10px] text-muted-foreground/70">
              BIS-mitra एक सहायक है, प्राधिकरण नहीं। आधिकारिक निर्णयों के लिए BIS क्षेत्रीय कार्यालय से संपर्क करें।
            </p>
          </div>
        </aside>
      </div>
    );
  }
);

Sidebar.displayName = "Sidebar";
