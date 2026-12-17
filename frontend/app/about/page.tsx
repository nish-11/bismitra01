"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileSheet } from "@/components/layout/MobileSheet";
import { ToranBanner } from "@/components/home/ToranDecoration";
import { WarliIllustration } from "@/components/ui";
import { type SupportedLanguageCode } from "@/components/common/LanguageSelector";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function AboutPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [persona, setPersona] = useState<"msme" | "consumer" | "student">("msme");
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <ToranBanner />

      <Header
        onMenuClick={() => setIsSidebarOpen(true)}
        showMenuButton={true}
        language={language}
        onLanguageChange={setLanguage}
      />

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        persona={persona}
        onPersonaChange={setPersona}
        language={language}
        onLanguageChange={setLanguage}
      />

      <MobileSheet
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        persona={persona}
        onPersonaChange={setPersona}
        language={language}
        onLanguageChange={setLanguage}
      />

      <main className="flex-1 flex flex-col w-full min-w-0">
        <div className="container-heritage flex-1 py-8 sm:py-10 md:py-14">
          <div className="text-center max-w-3xl mx-auto mb-10 md:mb-14">
            <span className="section-label inline-block">About BIS-mitra</span>
            <h1 className="section-heading">About BIS-mitra</h1>
            <p className="section-description mx-auto mt-4">
              BIS-mitra is an independent public helpdesk for Indian Standards and BIS services.
              It helps MSMEs, consumers, students, and professionals navigate the complex landscape
              of Indian Standards, certification schemes, Quality Control Orders, and testing laboratories.
            </p>
          </div>

          {/* Purpose Section */}
          <section className="section-heritage-sm" aria-labelledby="purpose-heading">
            <h2 id="purpose-heading" className="section-heading text-center mb-10">
              Purpose
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
              <article className="card-heritage p-6 md:p-8">
                <div className="flex gap-4 items-start">
                  <WarliIllustration scene="office" size="md" color="indigo" className="flex-shrink-0" aria-hidden="true" />
                  <div>
                    <h3 className="font-heading text-xl font-medium text-foreground mb-2">
                      Simplify Access to Standards
                    </h3>
                    <p className="font-body text-text-secondary leading-relaxed">
                      Make Indian Standards searchable and understandable for everyone — from small manufacturers
                      to consumers checking product quality.
                    </p>
                  </div>
                </div>
              </article>
              <article className="card-heritage p-6 md:p-8">
                <div className="flex gap-4 items-start">
                  <WarliIllustration scene="certificate" size="md" color="terracotta" className="flex-shrink-0" aria-hidden="true" />
                  <div>
                    <h3 className="font-heading text-xl font-medium text-foreground mb-2">
                      Demystify Certification
                    </h3>
                    <p className="font-body text-text-secondary leading-relaxed">
                      Explain BIS certification schemes (Scheme I, Scheme II, Hallmarking) in plain language
                      with clear guidance on applicability and process.
                    </p>
                  </div>
                </div>
              </article>
              <article className="card-heritage p-6 md:p-8">
                <div className="flex gap-4 items-start">
                  <WarliIllustration scene="lab" size="md" color="leaf" className="flex-shrink-0" aria-hidden="true" />
                  <div>
                    <h3 className="font-heading text-xl font-medium text-foreground mb-2">
                      Connect to Testing Labs
                    </h3>
                    <p className="font-body text-text-secondary leading-relaxed">
                      Help users find BIS-recognised and NABL-accredited laboratories for product testing
                      across different categories and locations.
                    </p>
                  </div>
                </div>
              </article>
              <article className="card-heritage p-6 md:p-8">
                <div className="flex gap-4 items-start">
                  <WarliIllustration scene="search" size="md" color="turmeric" className="flex-shrink-0" aria-hidden="true" />
                  <div>
                    <h3 className="font-heading text-xl font-medium text-foreground mb-2">
                      Track Quality Control Orders
                    </h3>
                    <p className="font-body text-text-secondary leading-relaxed">
                      Provide up-to-date information on mandatory QCOs, effective dates, and compliance
                      requirements for notified product categories.
                    </p>
                  </div>
                </div>
              </article>
            </div>
          </section>

          {/* Knowledge Sources Section */}
          <section className="section-heritage-sm bg-gold-pale/30 rounded-2xl px-4 sm:px-6 my-8" aria-labelledby="sources-heading">
            <div className="text-center mb-10">
              <span className="section-label inline-block">Data Sources</span>
              <h2 id="sources-heading" className="section-heading">
                Knowledge Sources
              </h2>
              <p className="section-description mx-auto mt-3">
                All information in BIS-mitra is grounded in official published sources.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              <article className="card-heritage p-6 text-center">
                <WarliIllustration scene="standard" size="lg" color="indigo" className="mx-auto mb-4" aria-hidden="true" />
                <h3 className="font-heading text-lg font-medium text-foreground mb-2">BIS Portal</h3>
                <p className="font-body text-text-secondary text-sm">
                  Official standards catalogue, QCO notifications, and certification information from{" "}
                  <a href="https://www.bis.gov.in" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    bis.gov.in
                  </a>
                </p>
              </article>
              <article className="card-heritage p-6 text-center">
                <WarliIllustration scene="search" size="lg" color="terracotta" className="mx-auto mb-4" aria-hidden="true" />
                <h3 className="font-heading text-lg font-medium text-foreground mb-2">ManakOnline</h3>
                <p className="font-body text-text-secondary text-sm">
                  BIS standards search portal with detailed standard metadata from{" "}
                  <a href="https://www.manakonline.in" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    manakonline.in
                  </a>
                </p>
              </article>
              <article className="card-heritage p-6 text-center">
                <WarliIllustration scene="lab" size="lg" color="leaf" className="mx-auto mb-4" aria-hidden="true" />
                <h3 className="font-heading text-lg font-medium text-foreground mb-2">BIS Care App</h3>
                <p className="font-body text-text-secondary text-sm">
                  Mobile app for licence verification, complaint registration, and hallmark verification from{" "}
                  <a href="https://www.biscare.gov.in" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    biscare.gov.in
                  </a>
                </p>
              </article>
            </div>
          </section>

          {/* Limitations Section */}
          <section className="section-heritage-sm" aria-labelledby="limitations-heading">
            <div className="text-center mb-10">
              <span className="section-label inline-block">Important Limitations</span>
              <h2 id="limitations-heading" className="section-heading">
                What BIS-mitra Cannot Do
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl mx-auto">
              {[
                "Provide legal advice or binding interpretations",
                "Replace decisions by BIS officials or authorised officers",
                "Guarantee certification approval or licence issuance",
                "Access private, confidential, or proprietary data",
                "Issue official notifications, orders, or circulars",
                "Collect fees or process payments on behalf of BIS",
              ].map((item, i) => (
                <div key={i} className="card-heritage p-5 flex items-start gap-3">
                  <svg className="w-5 h-5 flex-shrink-0 text-terracotta mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  <span className="font-body text-text-primary">{item}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Provenance Section */}
          <section id="provenance" className="section-heritage-sm bg-navy-pale/30 rounded-2xl px-4 sm:px-6 my-8" aria-labelledby="provenance-heading">
            <div className="text-center max-w-3xl mx-auto">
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
                  href="https://www.bis.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline text-base px-6 py-3"
                >
                  Official BIS Portal →
                </a>
                <a
                  href="https://www.manakonline.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-terracotta text-base px-6 py-3"
                >
                  ManakOnline →
                </a>
              </div>
            </div>
          </section>

          {/* Disclaimer */}
          <div className="text-center pt-6 pb-2 border-t border-border/50">
            <p className="font-label text-xs text-muted-foreground/80">
              BIS-mitra एक सहायक है, प्राधिकरण नहीं। आधिकारिक निर्णयों के लिए{" "}
              <a href="https://www.bis.gov.in" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                bis.gov.in
              </a>{" "}
              पर जाएँ।
            </p>
          </div>
        </div>

        <Footer />
      </main>
    </div>
  );
}
