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

interface Lab {
  id: string;
  name: string;
  city: string;
  state: string;
  categories: string[];
  accreditation: string[];
  contact: string;
  website?: string;
  bisRecognised: boolean;
  nablAccredited: boolean;
}

const MOCK_LABS: Lab[] = [
  {
    id: "lab-1",
    name: "National Test House (NTH)",
    city: "Kolkata",
    state: "West Bengal",
    categories: ["Electrical", "Electronics", "Mechanical", "Chemical"],
    accreditation: ["NABL", "BIS Recognised", "ISO/IEC 17025"],
    contact: "+91-33-2479-XXXX",
    website: "https://www.nth.gov.in",
    bisRecognised: true,
    nablAccredited: true,
  },
  {
    id: "lab-2",
    name: "Central Power Research Institute (CPRI)",
    city: "Bengaluru",
    state: "Karnataka",
    categories: ["Electrical", "Power Equipment", "High Voltage"],
    accreditation: ["NABL", "BIS Recognised", "ISO/IEC 17025"],
    contact: "+91-80-2360-XXXX",
    website: "https://www.cpri.in",
    bisRecognised: true,
    nablAccredited: true,
  },
  {
    id: "lab-3",
    name: "Electronics Regional Test Laboratory (ERTL)",
    city: "New Delhi",
    state: "Delhi",
    categories: ["Electronics", "IT Equipment", "Telecom"],
    accreditation: ["NABL", "BIS Recognised", "ISO/IEC 17025"],
    contact: "+91-11-2306-XXXX",
    website: "https://www.ertl.gov.in",
    bisRecognised: true,
    nablAccredited: true,
  },
  {
    id: "lab-4",
    name: "National Physical Laboratory (NPL)",
    city: "New Delhi",
    state: "Delhi",
    categories: ["Physical", "Metrology", "Calibration"],
    accreditation: ["NABL", "BIS Recognised", "ISO/IEC 17025"],
    contact: "+91-11-4560-XXXX",
    website: "https://www.nplindia.org",
    bisRecognised: true,
    nablAccredited: true,
  },
  {
    id: "lab-5",
    name: "Shriram Institute for Industrial Research",
    city: "Delhi",
    state: "Delhi",
    categories: ["Chemical", "Food", "Textiles", "Polymers"],
    accreditation: ["NABL", "BIS Recognised", "ISO/IEC 17025"],
    contact: "+91-11-2718-XXXX",
    website: "https://www.shriraminstitute.org",
    bisRecognised: true,
    nablAccredited: true,
  },
  {
    id: "lab-6",
    name: "TUV SUD South Asia Pvt Ltd",
    city: "Pune",
    state: "Maharashtra",
    categories: ["Electrical", "Electronics", "Automotive", "Mechanical"],
    accreditation: ["NABL", "BIS Recognised", "ISO/IEC 17025"],
    contact: "+91-20-6628-XXXX",
    website: "https://www.tuvsud.com",
    bisRecognised: true,
    nablAccredited: true,
  },
  {
    id: "lab-7",
    name: "Intertek India Pvt Ltd",
    city: "Gurugram",
    state: "Haryana",
    categories: ["Electrical", "Electronics", "Toys", "Textiles"],
    accreditation: ["NABL", "BIS Recognised", "ISO/IEC 17025"],
    contact: "+91-124-4848-XXXX",
    website: "https://www.intertek.com",
    bisRecognised: true,
    nablAccredited: true,
  },
  {
    id: "lab-8",
    name: "Bureau Veritas Consumer Products Services",
    city: "Mumbai",
    state: "Maharashtra",
    categories: ["Electrical", "Electronics", "Toys", "Chemical"],
    accreditation: ["NABL", "BIS Recognised", "ISO/IEC 17025"],
    contact: "+91-22-6695-XXXX",
    website: "https://www.bureauveritas.com",
    bisRecognised: true,
    nablAccredited: true,
  },
  {
    id: "lab-9",
    name: "ERDA (Electrical Research & Development Association)",
    city: "Vadodara",
    state: "Gujarat",
    categories: ["Electrical", "Power Equipment", "Cables"],
    accreditation: ["NABL", "BIS Recognised", "ISO/IEC 17025"],
    contact: "+91-265-232-XXXX",
    website: "https://www.erda.in",
    bisRecognised: true,
    nablAccredited: true,
  },
  {
    id: "lab-10",
    name: "Centre for Materials for Electronics Technology (C-MET)",
    city: "Pune",
    state: "Maharashtra",
    categories: ["Electronic Materials", "Semiconductors", "Advanced Materials"],
    accreditation: ["NABL", "BIS Recognised", "ISO/IEC 17025"],
    contact: "+91-20-2589-XXXX",
    website: "https://www.cmet.gov.in",
    bisRecognised: true,
    nablAccredited: true,
  },
];

const ALL_CATEGORIES = [
  "All",
  "Electrical",
  "Electronics",
  "Mechanical",
  "Chemical",
  "Food",
  "Power Equipment",
  "IT Equipment",
  "Telecom",
  "Automotive",
  "Toys",
  "Textiles",
  "Physical",
  "Metrology",
  "Calibration",
  "Cables",
  "Semiconductors",
];

export default function LabsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [persona, setPersona] = useState<"msme" | "consumer" | "student">("msme");
  const { language, setLanguage, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [showBisOnly, setShowBisOnly] = useState(true);
  const [showNablOnly, setShowNablOnly] = useState(true);

  const locations = useMemo(() => {
    const locs = [...new Set(MOCK_LABS.map((lab) => `${lab.city}, ${lab.state}`))];
    return ["All", ...locs.sort()];
  }, []);

  const filteredLabs = useMemo(() => {
    return MOCK_LABS.filter((lab) => {
      const matchesSearch =
        lab.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lab.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lab.state.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lab.categories.some((cat) => cat.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory = selectedCategory === "All" || lab.categories.includes(selectedCategory);
      const matchesLocation = selectedLocation === "All" || `${lab.city}, ${lab.state}` === selectedLocation;
      const matchesBis = !showBisOnly || lab.bisRecognised;
      const matchesNabl = !showNablOnly || lab.nablAccredited;
      return matchesSearch && matchesCategory && matchesLocation && matchesBis && matchesNabl;
    });
  }, [searchQuery, selectedCategory, selectedLocation, showBisOnly, showNablOnly]);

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
            <span className="section-label inline-block">Laboratory Directory • प्रयोगशाला निर्देशिका</span>
            <h1 className="section-heading">BIS-Recognised Laboratories</h1>
            <p className="section-description mx-auto mt-4">
              Find NABL-accredited and BIS-recognised testing laboratories for your product.
              Filter by testing category, location, and accreditation type.
            </p>
          </div>

          {/* Search and Filters */}
          <div className="card-heritage p-5 sm:p-6 mb-8">
            <div className="space-y-4 lg:space-y-0 lg:flex lg:flex-wrap lg:items-end lg:gap-4">
              <div className="lg:flex-1 min-w-[240px]">
                <label htmlFor="lab-search" className="label-heritage">
                  Search Laboratories
                </label>
                <div className="relative">
                  <WarliIllustration
                    scene="search"
                    size="sm"
                    color="muted"
                    className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none !w-8 !h-8"
                  />
                  <input
                    id="lab-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by name, city, or testing category..."
                    className="input-heritage pl-12"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:flex lg:gap-4">
                <div className="lg:w-44">
                  <label htmlFor="lab-category-filter" className="label-heritage">
                    Category
                  </label>
                  <select
                    id="lab-category-filter"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="select-heritage"
                  >
                    {ALL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="lg:w-52">
                  <label htmlFor="lab-location-filter" className="label-heritage">
                    Location
                  </label>
                  <select
                    id="lab-location-filter"
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="select-heritage"
                  >
                    {locations.map((loc) => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pb-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showBisOnly}
                    onChange={(e) => setShowBisOnly(e.target.checked)}
                    className="w-4 h-4 rounded border-border text-gold focus:ring-gold"
                  />
                  <span className="font-label text-sm text-text-primary">BIS Recognised</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showNablOnly}
                    onChange={(e) => setShowNablOnly(e.target.checked)}
                    className="w-4 h-4 rounded border-border text-gold focus:ring-gold"
                  />
                  <span className="font-label text-sm text-text-primary">NABL Accredited</span>
                </label>
              </div>
            </div>
          </div>

          {/* Results Count */}
          <div className="mb-4 flex items-center justify-between">
            <p className="font-body text-text-secondary">
              Showing <span className="font-semibold text-foreground">{filteredLabs.length}</span> of {MOCK_LABS.length} laboratories
            </p>
          </div>

          {/* Labs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredLabs.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <WarliIllustration scene="question" size="xl" color="muted" className="mx-auto mb-4" />
                <p className="font-body text-text-secondary">
                  No laboratories match your filters. Try adjusting your search.
                </p>
              </div>
            ) : (
              filteredLabs.map((lab) => (
                <article
                  key={lab.id}
                  className="card-heritage p-6 relative overflow-hidden group flex flex-col"
                >
                  <div className="flex items-start justify-between gap-2 mb-4">
                    <div className="flex-1">
                      <h2 className="font-heading text-lg font-medium text-foreground mb-1">
                        {lab.name}
                      </h2>
                      <p className="font-body text-sm text-text-secondary">
                        {lab.city}, {lab.state}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {lab.bisRecognised && (
                        <span className="badge-heritage badge-navy text-[10px] px-2 py-0.5">
                          BIS
                        </span>
                      )}
                      {lab.nablAccredited && (
                        <span className="badge-heritage badge-leaf text-[10px] px-2 py-0.5">
                          NABL
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Categories */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {lab.categories.slice(0, 4).map((cat) => (
                      <span key={cat} className="badge-heritage badge-gold text-xs">
                        {cat}
                      </span>
                    ))}
                    {lab.categories.length > 4 && (
                      <span className="badge-heritage badge-muted text-xs">
                        +{lab.categories.length - 4} more
                      </span>
                    )}
                  </div>

                  {/* Accreditations */}
                  <div className="mb-4 pt-3 border-t border-border/50">
                    <p className="font-label text-xs text-text-secondary mb-2">Accreditations:</p>
                    <div className="flex flex-wrap gap-1">
                      {lab.accreditation.map((acc) => (
                        <span key={acc} className="badge-heritage badge-terracotta text-[10px] px-2 py-0.5">
                          {acc}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Contact */}
                  <div className="mb-4 flex-1">
                    <p className="font-body text-sm text-text-secondary">
                      <strong>Contact:</strong> {lab.contact}
                    </p>
                    {lab.website && (
                      <a
                        href={lab.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-label text-sm text-gold hover:text-gold-hover inline-flex items-center gap-1 mt-1"
                      >
                        Website ↗
                      </a>
                    )}
                  </div>

                  <Link
                    href={`/assistant?q=${encodeURIComponent(`Tell me about testing at ${lab.name} in ${lab.city}`)}`}
                    className="font-label text-sm font-medium text-gold hover:text-gold-hover inline-flex items-center gap-1 transition-colors w-full justify-center pt-2 border-t border-border/40"
                  >
                    Ask AI About Lab
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </article>
              ))
            )}
          </div>

          <p className="font-label text-xs text-text-muted text-center mt-8 pt-4 border-t border-border/50">
            Sample directory — Verify live laboratory recognition on bis.gov.in
          </p>
        </div>

        <Footer />
      </main>
    </div>
  );
}
