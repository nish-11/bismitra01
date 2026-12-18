"use client";

import { forwardRef, useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/common/Logo";
import { SUPPORTED_LANGUAGES, type SupportedLanguageCode } from "@/components/common/LanguageSelector";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/auth/AuthContext";
import type { TranslationKey } from "@/lib/i18n/translations";

interface HeaderProps {
  className?: string;
  onMenuClick?: () => void;
  showMenuButton?: boolean;
  language?: SupportedLanguageCode;
  onLanguageChange?: (lang: SupportedLanguageCode) => void;
}

const NAV_ITEMS: readonly { key: TranslationKey; href: string }[] = [
  { key: "nav.home", href: "/" },
  { key: "nav.assistant", href: "/assistant" },
  { key: "nav.standards", href: "/standards" },
  { key: "nav.qcos", href: "/qcos" },
  { key: "nav.labs", href: "/labs" },
  { key: "nav.about", href: "/about" },
];

export const Header = forwardRef<HTMLElement, HeaderProps>(
  (
    {
      className,
      onMenuClick,
      showMenuButton = true,
      language,
      onLanguageChange,
    },
    ref
  ) => {
    const pathname = usePathname();
    const router = useRouter();
    const { language: ctxLanguage, setLanguage: ctxSetLanguage, t } = useLanguage();
    const { user, isGuest, openAuthModal, logout } = useAuth();
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const activeLanguage = language ?? ctxLanguage;
    const handleLanguageChange = onLanguageChange ?? ctxSetLanguage;
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
      const handleScroll = () => {
        setIsScrolled(window.scrollY > 20);
      };
      window.addEventListener("scroll", handleScroll, { passive: true });
      return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
      <header
        ref={ref}
        className={cn(
          "w-full sticky top-0 z-40 transition-all duration-300 border-b",
          isScrolled
            ? "bg-parchment/95 backdrop-blur-md border-border/70 shadow-card"
            : "bg-parchment/90 backdrop-blur-sm border-border/40",
          className
        )}
      >
        <div className="container-heritage">
          <div className="flex items-center justify-between h-16 gap-3 md:gap-4">
            {/* Left: Logo */}
            <Link
              href="/"
              className="flex items-center gap-2 shrink-0 no-underline"
              aria-label="BIS-mitra Home"
            >
              <Logo variant="full" size="md" />
            </Link>

            {/* Center: Navigation (Desktop) */}
            <nav className="hidden md:flex items-center gap-1 lg:gap-1.5" aria-label="Main navigation">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "font-label text-sm font-medium px-3 py-2 rounded-lg transition-all duration-200 no-underline",
                      "min-h-[40px] flex items-center whitespace-nowrap",
                      isActive
                        ? "bg-gold-pale text-navy border border-gold-light font-semibold"
                        : "text-text-secondary hover:text-text-primary hover:bg-gold-pale/50"
                    )}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {t(item.key)}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Language selector + Preferences drawer + Mobile nav toggle */}
            <div className="flex items-center gap-2 shrink-0">
              {language && onLanguageChange && (
                <div className="relative">
                  <label htmlFor="header-language-select" className="sr-only">
                    Select Language
                  </label>
                  <select
                    id="header-language-select"
                    value={language}
                    onChange={(e) => onLanguageChange(e.target.value as SupportedLanguageCode)}
                    aria-label="Select Language"
                    className="h-10 pl-3 pr-7 rounded-lg border border-border bg-card font-label text-xs sm:text-sm text-text-primary focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 cursor-pointer"
                  >
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.native}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {user ? (
                <div className="relative hidden sm:block">
                  <button
                    type="button"
                    onClick={() => setIsProfileOpen((o) => !o)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-gold-pale/60 text-foreground border border-border/60 hover:bg-gold-pale transition-colors flex items-center gap-1.5"
                  >
                    <span>{user.full_name}</span>
                    <span className="text-[10px]">▾</span>
                  </button>
                  {isProfileOpen && (
                    <div className="absolute right-0 mt-1.5 w-40 rounded-lg bg-parchment border border-border shadow-lg py-1 z-50">
                      <Link
                        href="/dashboard"
                        onClick={() => setIsProfileOpen(false)}
                        className="block px-3 py-2 text-xs text-foreground hover:bg-gold-pale/50 no-underline"
                      >
                        {t("nav.profile")} / {t("auth.dashboard")}
                      </Link>
                      <Link
                        href="/assistant"
                        onClick={() => setIsProfileOpen(false)}
                        className="block px-3 py-2 text-xs text-foreground hover:bg-gold-pale/50 no-underline"
                      >
                        Conversation History
                      </Link>
                      <button
                        type="button"
                        onClick={async () => {
                          setIsProfileOpen(false);
                          await logout();
                          router.replace("/entry");
                        }}
                        className="w-full text-left px-3 py-2 text-xs text-kumkum hover:bg-kumkum/10"
                      >
                        {t("auth.logout")}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  {isGuest && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-gold-pale text-foreground border border-gold/40">
                      <span aria-hidden="true">👤</span>
                      <span>Guest</span>
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => openAuthModal("login")}
                    className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-kumkum text-white hover:bg-kumkum/90 transition-colors"
                  >
                    {t("auth.login")}
                  </button>
                </div>
              )}

              {showMenuButton && onMenuClick && (
                <button
                  type="button"
                  onClick={onMenuClick}
                  className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-lg border border-border bg-card hover:bg-gold-pale/60 text-text-primary font-label text-xs font-medium transition-colors"
                  aria-label="Open persona and quick settings"
                  title="Persona & Settings"
                >
                  <svg className="w-4 h-4 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                  </svg>
                  <span className="hidden lg:inline">Profile</span>
                </button>
              )}

              <button
                type="button"
                className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-border bg-card text-text-primary hover:bg-gold-pale/60 transition-colors"
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMobileMenuOpen && (
            <div className="md:hidden py-3 border-t border-border/50 animate-slide-up">
              <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
                {NAV_ITEMS.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/" && pathname.startsWith(item.href));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={cn(
                        "font-label text-base font-medium px-4 py-2.5 rounded-lg transition-all duration-200 no-underline",
                        "min-h-[44px] flex items-center",
                        isActive
                          ? "bg-gold-pale text-navy border border-gold-light font-semibold"
                          : "text-text-secondary hover:text-text-primary hover:bg-gold-pale/50"
                      )}
                      aria-current={isActive ? "page" : undefined}
                    >
                      {t(item.key)}
                    </Link>
                  );
                })}
                {user ? (
                <div className="relative hidden sm:block">
                  <button
                    type="button"
                    onClick={() => setIsProfileOpen((o) => !o)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-gold-pale/60 text-foreground border border-border/60 hover:bg-gold-pale transition-colors flex items-center gap-1.5"
                  >
                    <span>{user.full_name}</span>
                    <span className="text-[10px]">▾</span>
                  </button>
                  {isProfileOpen && (
                    <div className="absolute right-0 mt-1.5 w-40 rounded-lg bg-parchment border border-border shadow-lg py-1 z-50">
                      <Link
                        href="/dashboard"
                        onClick={() => setIsProfileOpen(false)}
                        className="block px-3 py-2 text-xs text-foreground hover:bg-gold-pale/50 no-underline"
                      >
                        {t("nav.profile")} / {t("auth.dashboard")}
                      </Link>
                      <Link
                        href="/assistant"
                        onClick={() => setIsProfileOpen(false)}
                        className="block px-3 py-2 text-xs text-foreground hover:bg-gold-pale/50 no-underline"
                      >
                        Conversation History
                      </Link>
                      <button
                        type="button"
                        onClick={async () => {
                          setIsProfileOpen(false);
                          await logout();
                          router.replace("/entry");
                        }}
                        className="w-full text-left px-3 py-2 text-xs text-kumkum hover:bg-kumkum/10"
                      >
                        {t("auth.logout")}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  {isGuest && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-gold-pale text-foreground border border-gold/40">
                      <span aria-hidden="true">👤</span>
                      <span>Guest</span>
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => openAuthModal("login")}
                    className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-kumkum text-white hover:bg-kumkum/90 transition-colors"
                  >
                    {t("auth.login")}
                  </button>
                </div>
              )}

              {showMenuButton && onMenuClick && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      onMenuClick();
                    }}
                    className="sm:hidden mt-1 font-label text-sm font-medium px-4 py-2.5 rounded-lg border border-border bg-card text-text-primary text-left flex items-center gap-2"
                  >
                    <svg className="w-4 h-4 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                    </svg>
                    <span>Persona & Language Settings</span>
                  </button>
                )}
              </nav>
            </div>
          )}
        </div>
      </header>
    );
  }
);

Header.displayName = "Header";
