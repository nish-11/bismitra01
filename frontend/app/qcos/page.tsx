"use client";

import { useState, useMemo } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileSheet } from "@/components/layout/MobileSheet";
import { ToranBanner } from "@/components/home/ToranDecoration";
import { WarliIllustration } from "@/components/ui";
import { type SupportedLanguageCode } from "@/components/common/LanguageSelector";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface QCO {
  productCategory: string;
  hsCode: string;
  qcoNumber: string;
  standard: string;
  gazetteDate: string;
  effectiveDate: string;
  status: "Gazetted" | "In Force" | "Upcoming";
  ministry: string;
}

const MOCK_QCOS: QCO[] = [
  {
    productCategory: "Smart Ceiling Fans",
    hsCode: "8414",
    qcoNumber: "S.O. 1234(E)",
    standard: "IS 374",
    gazetteDate: "01 Jul 2024",
    effectiveDate: "01 Jul 2025",
    status: "Gazetted",
    ministry: "Ministry of Heavy Industries",
  },
  {
    productCategory: "Electric Water Heaters",
    hsCode: "8516",
    qcoNumber: "S.O. 1235(E)",
    standard: "IS 302-2-21",
    gazetteDate: "01 Oct 2024",
    effectiveDate: "01 Oct 2025",
    status: "Gazetted",
    ministry: "Ministry of Commerce & Industry",
  },
  {
    productCategory: "Pressure Cookers",
    hsCode: "7323",
    qcoNumber: "S.O. 1236(E)",
    standard: "IS 2347",
    gazetteDate: "01 Jan 2025",
    effectiveDate: "01 Jan 2026",
    status: "Gazetted",
    ministry: "Ministry of Consumer Affairs",
  },
  {
    productCategory: "Two-Wheeler Helmets",
    hsCode: "6506",
    qcoNumber: "S.O. 1237(E)",
    standard: "IS 4151",
    gazetteDate: "01 Apr 2025",
    effectiveDate: "01 Apr 2026",
    status: "Gazetted",
    ministry: "Ministry of Road Transport",
  },
  {
    productCategory: "Cement (OPC, PPC)",
    hsCode: "2523",
    qcoNumber: "S.O. 1238(E)",
    standard: "IS 269 / IS 1489",
    gazetteDate: "01 Jul 2023",
    effectiveDate: "01 Jul 2023",
    status: "In Force",
    ministry: "Ministry of Commerce & Industry",
  },
  {
    productCategory: "Drinking Water (Packaged)",
    hsCode: "2201",
    qcoNumber: "S.O. 1239(E)",
    standard: "IS 14543",
    gazetteDate: "01 Oct 2024",
    effectiveDate: "01 Oct 2025",
    status: "Gazetted",
    ministry: "Ministry of Consumer Affairs",
  },
  {
    productCategory: "Toys",
    hsCode: "9503",
    qcoNumber: "S.O. 1240(E)",
    standard: "IS 9873 Series",
    gazetteDate: "01 Jan 2025",
    effectiveDate: "01 Jul 2025",
    status: "Upcoming",
    ministry: "Ministry of Commerce & Industry",
  },
  {
    productCategory: "LED Lamps",
    hsCode: "8539",
    qcoNumber: "S.O. 1241(E)",
    standard: "IS 16102",
    gazetteDate: "01 Oct 2024",
    effectiveDate: "01 Apr 2025",
    status: "In Force",
    ministry: "Ministry of Electronics & IT",
  },
];

const STATUS_COLORS = {
  Gazetted: "badge-stamp-gazetted",
  "In Force": "badge-stamp-checked",
  Upcoming: "badge-stamp-voluntary",
};

const PARCHI_TILTS = [
  "-rotate-1",
  "rotate-[0.8deg]",
  "-rotate-[0.6deg]",
  "rotate-1",
  "-rotate-[0.8deg]",
  "rotate-[0.5deg]",
];

export default function QCOsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [persona, setPersona] = useState<"msme" | "consumer" | "student">("msme");
  const { language, setLanguage, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<"All" | "Gazetted" | "In Force" | "Upcoming">("All");

  const filteredQCOs = useMemo(() => {
    return MOCK_QCOS.filter((qco) => {
      const matchesSearch =
        qco.productCategory.toLowerCase().includes(searchQuery.toLowerCase()) ||
        qco.qcoNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        qco.standard.toLowerCase().includes(searchQuery.toLowerCase()) ||
        qco.hsCode.includes(searchQuery);
      const matchesStatus = selectedStatus === "All" || qco.status === selectedStatus;
      return matchesSearch && matchesStatus;
    });
  }, [searchQuery, selectedStatus]);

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
          <div className="text-center max-w-3xl mx-auto mb-8 md:mb-12">
            <span className="section-label inline-block">Notice Board • Quality Control Orders</span>
            <h1 className="section-heading">Quality Control Orders</h1>
            <p className="section-description mx-auto mt-4">
              Quality Control Orders (QCOs) make BIS certification mandatory for notified products.
              Manufacturers must obtain a BIS licence before selling these products in India.
              Browse active, upcoming, and gazetted QCOs pinned below.
            </p>
          </div>

          {/* Search and Filter */}
          <div className="card-heritage p-5 sm:p-6 mb-8">
            <div className="space-y-4 md:space-y-0 md:flex md:items-end md:gap-5">
              <div className="md:flex-1">
                <label htmlFor="qco-search" className="label-heritage">
                  Search QCOs
                </label>
                <div className="relative">
                  <WarliIllustration
                    scene="search"
                    size="sm"
                    color="muted"
                    className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none !w-8 !h-8"
                  />
                  <input
                    id="qco-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by product, QCO number, or standard..."
                    className="input-heritage pl-12"
                  />
                </div>
              </div>

              <div className="md:w-48">
                <label htmlFor="qco-status-filter" className="label-heritage">
                  Status
                </label>
                <select
                  id="qco-status-filter"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as any)}
                  className="select-heritage"
                >
                  <option value="All">All Status</option>
                  <option value="Gazetted">Gazetted</option>
                  <option value="In Force">In Force</option>
                  <option value="Upcoming">Upcoming</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="mb-4 flex items-center justify-between">
            <p className="font-body text-text-secondary">
              Showing <span className="font-semibold text-foreground">{filteredQCOs.length}</span> of {MOCK_QCOS.length} QCOs
            </p>
          </div>

          {/* Suchna Patta Wooden Notice Board */}
          <div className="suchna-patta-board">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7">
              {filteredQCOs.length === 0 ? (
                <div className="col-span-full text-center py-12 bg-card/80 rounded-xl p-6">
                  <WarliIllustration scene="question" size="xl" color="muted" className="mx-auto mb-4" />
                  <p className="font-body text-text-secondary">
                    No QCOs match your filters. Try adjusting your search.
                  </p>
                </div>
              ) : (
                filteredQCOs.map((qco, i) => (
                  <article
                    key={qco.qcoNumber}
                    className={cn(
                      "parchi-slip p-5 pt-6 border-l-4 border-l-gold",
                      PARCHI_TILTS[i % PARCHI_TILTS.length]
                    )}
                  >
                    {/* Pushpin */}
                    <div className="pushpin" aria-hidden="true" />

                    {/* Top badges */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="font-label text-[11px] font-medium px-2 py-0.5 rounded bg-gold-pale text-text-primary border border-gold-light">
                        {qco.gazetteDate}
                      </span>
                      <span className={cn("badge-stamp text-[10px] px-2 py-0.5", STATUS_COLORS[qco.status])}>
                        {qco.status}
                      </span>
                    </div>

                    <h2 className="font-heading text-lg font-semibold text-foreground mb-2">
                      {qco.productCategory}
                    </h2>

                    <div className="space-y-1 font-body text-sm text-text-secondary mb-4">
                      <p><strong>HSN:</strong> {qco.hsCode}</p>
                      <p><strong>Standard:</strong> {qco.standard}</p>
                      <p><strong>QCO:</strong> {qco.qcoNumber}</p>
                      <p><strong>Ministry:</strong> {qco.ministry}</p>
                    </div>

                    <div className="pt-3 border-t border-border/50 space-y-1 font-body text-xs text-text-secondary">
                      <p><strong>Gazetted:</strong> {qco.gazetteDate}</p>
                      <p><strong>Effective:</strong> {qco.effectiveDate}</p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <Link
                        href={`/assistant?q=${encodeURIComponent(`Tell me about the QCO ${qco.qcoNumber} for ${qco.productCategory} (${qco.standard})`)}`}
                        className="font-label text-xs font-medium text-terracotta hover:text-terracotta-hover inline-flex items-center gap-1 transition-colors"
                      >
                        Ask AI about QCO
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                      <a
                        href="https://www.bis.gov.in"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-label text-xs text-text-secondary hover:text-text-primary"
                      >
                        Official ↗
                      </a>
                    </div>

                    <p className="font-label text-[10px] text-text-muted mt-3 pt-2 border-t border-border/50">
                      Demo data — verify on ManakOnline
                    </p>
                  </article>
                ))
              )}
            </div>
          </div>

          <p className="font-label text-xs text-text-muted text-center mt-8 pt-4 border-t border-border/50">
            Sample notices — Connect to BIS ManakOnline for live QCO data
          </p>
        </div>

        <Footer />
      </main>
    </div>
  );
}
