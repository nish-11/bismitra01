"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Sidebar } from "@/components/layout/Sidebar";
import { CitationDrawer } from "@/components/layout/CitationDrawer";
import { MobileSheet } from "@/components/layout/MobileSheet";
import { HeroGreeting } from "@/components/home/HeroGreeting";
import { DukaanTiles } from "@/components/home/DukaanTiles";
import { QuestionBox } from "@/components/home/QuestionBox";
import { DisclaimerBanner } from "@/components/common/Disclaimer";
import { Divider } from "@/components/ui";
import { ThreeChecks } from "@/components/home/ThreeChecks";
import { KnowledgeStats } from "@/components/home/KnowledgeStats";
import { QCOSection } from "@/components/home/QCOSection";
import { CategoryBrowse } from "@/components/home/CategoryBrowse";
import { EightQuestions } from "@/components/home/EightQuestions";
import { LabelScanner } from "@/components/home/LabelScanner";
import { CertificationMarks } from "@/components/home/CertificationMarks";
import { ToranBanner } from "@/components/home/ToranDecoration";
import { type SupportedLanguageCode } from "@/components/common/LanguageSelector";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/auth/AuthContext";

export default function HomePage() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCitationOpen, setIsCitationOpen] = useState(false);
  const [citations] = useState<any[]>([]);
  const [persona, setPersona] = useState<"msme" | "consumer" | "student">("msme");
  const { language, setLanguage, t } = useLanguage();
  const { user, isGuest, enterAsGuest, openAuthModal } = useAuth();
  const [showDisclaimer, setShowDisclaimer] = useState(true);
  const [disclaimerDismissed, setDisclaimerDismissed] = useState(false);

  const handleQuestionSubmit = useCallback(
    (question: string, lang: SupportedLanguageCode) => {
      router.push(`/assistant?q=${encodeURIComponent(question)}&lang=${encodeURIComponent(lang)}`);
    },
    [router]
  );

  const handleDismissDisclaimer = useCallback(() => {
    setShowDisclaimer(false);
    setDisclaimerDismissed(true);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Mango-leaf & Marigold Toran Banner at Top */}
      <ToranBanner />

      {/* Header */}
      <Header
        onMenuClick={() => setIsSidebarOpen(true)}
        showMenuButton={true}
        language={language}
        onLanguageChange={setLanguage}
      />

      {/* Sidebar Drawer */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        persona={persona}
        onPersonaChange={setPersona}
        language={language}
        onLanguageChange={setLanguage}
      />

      {/* Mobile Sheet */}
      <MobileSheet
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        persona={persona}
        onPersonaChange={setPersona}
        language={language}
        onLanguageChange={setLanguage}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col w-full min-w-0">
        <div className="container-heritage flex-1 py-4 sm:py-6 md:py-10">
          {!user && !isGuest && (
            <div className="mb-6 p-4 rounded-xl bg-parchment/90 border border-gold/50 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="font-heading text-base font-semibold text-foreground">
                  {t("auth.loginTitle")}
                </p>
                <p className="font-body text-xs sm:text-sm text-text-secondary">
                  {t("auth.continueAsGuest")}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openAuthModal("login")}
                  className="btn-primary px-4 py-2 text-xs sm:text-sm font-semibold"
                >
                  {t("auth.login")}
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal("register")}
                  className="px-4 py-2 rounded-lg border border-kumkum/50 text-kumkum text-xs sm:text-sm font-semibold hover:bg-kumkum/10 transition-colors"
                >
                  {t("auth.register")}
                </button>
                <button
                  type="button"
                  onClick={enterAsGuest}
                  className="px-4 py-2 rounded-lg border border-border bg-background text-foreground text-xs sm:text-sm font-medium hover:bg-gold-pale/50 transition-colors"
                >
                  Enter as Guest
                </button>
              </div>
            </div>
          )}

          {/* Hero Greeting */}
          <HeroGreeting />

          {/* Bahi-Khata Question Box */}
          <QuestionBox
            onSubmit={handleQuestionSubmit}
            initialLanguage={language}
            placeholder={t("home.questionPlaceholder")}
          />

          {/* Kolam Divider */}
          <Divider variant="kolam" className="my-10 md:my-12" />

          {/* Dukaan Shelf Tiles */}
          <section aria-labelledby="dukaan-title" className="mb-12 md:mb-16">
            <h2 id="dukaan-title" className="sr-only">{t("home.dukaanTitle")}</h2>
            <DukaanTiles />
          </section>

          {/* Three Checks Section */}
          <ThreeChecks />

          {/* Knowledge Stats Section */}
          <KnowledgeStats />

          {/* Suchna Patta / QCO Section */}
          <QCOSection />

          {/* Category Browse Section */}
          <CategoryBrowse />

          {/* Eight Questions Section */}
          <EightQuestions />

          {/* Label Scanner Section */}
          <LabelScanner />

          {/* Certification Marks Section */}
          <CertificationMarks />

          {/* Kolam Divider */}
          <Divider variant="kolam" className="my-10 md:my-12" />

          {/* Provenance and Disclaimer Section */}
          <section
            className="section-heritage-sm bg-navy-pale/30 rounded-2xl mb-8"
            aria-labelledby="provenance-heading"
          >
            <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10 text-center">
              <span className="section-label inline-block">Independent Guide</span>
              <h2 id="provenance-heading" className="section-heading">
                Independent Standards Guide
              </h2>
              <p className="section-description mx-auto mt-4 mb-8">
                BIS-mitra is an independent public helpdesk for Indian Standards and BIS services.
                It does not issue licences or certificates and does not replace official BIS decisions.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <a
                  href="/about#provenance"
                  className="btn-outline-terracotta text-base px-6 py-3"
                >
                  Read full provenance
                </a>
                <a
                  href="https://www.bis.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline text-base px-6 py-3"
                >
                  Official BIS Portal →
                </a>
              </div>
            </div>
          </section>

          {/* Disclaimer Banner */}
          {showDisclaimer && !disclaimerDismissed && (
            <DisclaimerBanner
              variant="banner"
              dismissible
              onDismiss={handleDismissDisclaimer}
              className="mb-8"
            />
          )}

          {/* Footer note */}
          <div className="text-center pt-6 pb-2 border-t border-border/50">
            <p className="font-label text-xs text-muted-foreground/80">
              {t("home.disclaimer")}{" "}
              <a
                href="https://www.bis.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                {t("home.disclaimerLink")}
              </a>
              .
            </p>
          </div>
        </div>

        {/* Full-bleed Footer */}
        <Footer />
      </main>

      {/* Citation Drawer */}
      <CitationDrawer
        citations={citations}
        isOpen={isCitationOpen}
        onClose={() => setIsCitationOpen(false)}
      />
    </div>
  );
}
