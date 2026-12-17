"use client";

import { useState, useMemo, useEffect } from "react";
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

interface Standard {
  isNumber: string;
  title: string;
  category: string;
  revision: string;
  status: "Active" | "Withdrawn" | "Superseded";
  scope: string;
}

const MOCK_STANDARDS: Standard[] = [
  { isNumber: "IS 13252", title: "Information Technology Equipment - Safety", category: "Electronics", revision: "2018", status: "Active", scope: "Safety requirements for IT equipment" },
  { isNumber: "IS 302-1", title: "Safety of Household and Similar Electrical Appliances - General Requirements", category: "Electrical Appliances", revision: "2008", status: "Active", scope: "General safety requirements" },
  { isNumber: "IS 302-2-21", title: "Safety of Household Appliances - Particular Requirements for Storage Water Heaters", category: "Electrical Appliances", revision: "2018", status: "Active", scope: "Electric water heaters" },
  { isNumber: "IS 374", title: "Ceiling Fans - Specification", category: "Electrical Appliances", revision: "2019", status: "Active", scope: "Smart ceiling fans" },
  { isNumber: "IS 2347", title: "Pressure Cookers - Specification", category: "Pressure Cookers", revision: "2017", status: "Active", scope: "Stainless steel pressure cookers" },
  { isNumber: "IS 4151", title: "Protective Helmets for Two-Wheeler Riders", category: "Helmets", revision: "2015", status: "Active", scope: "Two-wheeler helmets" },
  { isNumber: "IS 269", title: "Ordinary Portland Cement - Specification", category: "Cement", revision: "2015", status: "Active", scope: "OPC cement" },
  { isNumber: "IS 1489", title: "Portland Pozzolana Cement - Specification", category: "Cement", revision: "2015", status: "Active", scope: "PPC cement" },
  { isNumber: "IS 14543", title: "Packaged Drinking Water - Specification", category: "Drinking Water", revision: "2016", status: "Active", scope: "Packaged drinking water" },
  { isNumber: "IS 13428", title: "Packaged Natural Mineral Water - Specification", category: "Drinking Water", revision: "2005", status: "Active", scope: "Natural mineral water" },
  { isNumber: "IS 9873-1", title: "Safety of Toys - Mechanical and Physical Properties", category: "Toys", revision: "2019", status: "Active", scope: "Toy safety - mechanical" },
  { isNumber: "IS 9873-2", title: "Safety of Toys - Flammability", category: "Toys", revision: "2017", status: "Active", scope: "Toy safety - flammability" },
  { isNumber: "IS 16102", title: "LED Modules for General Lighting - Safety Requirements", category: "Electronics", revision: "2022", status: "Active", scope: "LED bulbs and modules" },
  { isNumber: "IS 616", title: "Safety of Audio, Video and Similar Electronic Apparatus", category: "Electronics", revision: "2017", status: "Active", scope: "Audio/video equipment" },
  { isNumber: "IS 15780", title: "Milk Powder - Specification", category: "Food Products", revision: "2019", status: "Active", scope: "Milk powder" },
  { isNumber: "IS 1151", title: "Biscuits - Specification", category: "Food Products", revision: "2018", status: "Active", scope: "Biscuits" },
];

const CATEGORIES = [
  "All",
  "Electrical Appliances",
  "Electronics",
  "Pressure Cookers",
  "Helmets",
  "Cement",
  "Drinking Water",
  "Toys",
  "Food Products",
];

const STATUS_COLORS = {
  Active: "badge-leaf",
  Withdrawn: "badge-terracotta",
  Superseded: "badge-gold",
};

export default function StandardsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [persona, setPersona] = useState<"msme" | "consumer" | "student">("msme");
  const { language, setLanguage, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState<"All" | "Active" | "Withdrawn" | "Superseded">("All");
  const [sortBy, setSortBy] = useState<"number" | "title" | "category" | "revision">("number");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get("category");
    const isParam = params.get("is");
    const productParam = params.get("product");
    if (isParam || productParam) {
      setSearchQuery(isParam || productParam || "");
    }
    if (catParam) {
      const match = CATEGORIES.find((c) =>
        c.toLowerCase().includes(catParam.replace(/-/g, " ").toLowerCase())
      );
      if (match) setSelectedCategory(match);
    }
  }, []);

  const filteredStandards = useMemo(() => {
    const filtered = MOCK_STANDARDS.filter((standard) => {
      const matchesSearch =
        standard.isNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        standard.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        standard.scope.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "All" || standard.category === selectedCategory;
      const matchesStatus = selectedStatus === "All" || standard.status === selectedStatus;
      return matchesSearch && matchesCategory && matchesStatus;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "category") return a.category.localeCompare(b.category);
      if (sortBy === "revision") return b.revision.localeCompare(a.revision);
      return a.isNumber.localeCompare(b.isNumber);
    });
  }, [searchQuery, selectedCategory, selectedStatus, sortBy]);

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
            <span className="section-label inline-block">Standards Directory • मानक संग्रह</span>
            <h1 className="section-heading">Indian Standards</h1>
            <p className="section-description mx-auto mt-4">
              Search and browse Indian Standards (IS) published by BIS. Each standard includes its scope,
              revision year, and current status. Use filters to narrow down by category or status.
            </p>
          </div>

          {/* Featured Dukaan Shelf of Popular Standards */}
          <div className="mb-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-2 sm:px-4 items-end">
              {MOCK_STANDARDS.slice(0, 4).map((std) => (
                <Link
                  key={std.isNumber}
                  href={`/assistant?q=${encodeURIComponent(`Tell me about ${std.isNumber} (${std.title})`)}`}
                  className="group flex flex-col no-underline"
                >
                  <div className="mx-auto w-2/3 h-3 rounded-t-md bg-gradient-to-b from-amber-700/85 to-amber-900/90 transition-transform duration-300 group-hover:-translate-y-1" />
                  <div className="card-paper p-4 text-center rounded-t-sm border-t-2 border-gold/40">
                    <span className="font-label text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-gold-pale text-navy border border-gold-light">
                      {std.category}
                    </span>
                    <h2 className="font-heading text-lg font-semibold text-foreground mt-2 mb-1">
                      {std.isNumber}
                    </h2>
                    <p className="font-body text-xs text-text-secondary line-clamp-2">
                      {std.scope}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
            <div className="dukaan-shelf-plank -mt-0.5" aria-hidden="true" />
          </div>

          {/* Search and Filters */}
          <div className="card-heritage p-5 sm:p-6 mb-8">
            <div className="space-y-4 md:space-y-0 md:flex md:items-end md:gap-5">
              {/* Search */}
              <div className="md:flex-1">
                <label htmlFor="standards-search" className="label-heritage">
                  Search Standards
                </label>
                <div className="relative">
                  <WarliIllustration
                    scene="search"
                    size="sm"
                    color="muted"
                    className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none !w-8 !h-8"
                  />
                  <input
                    id="standards-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by IS number, title, or keyword..."
                    className="input-heritage pl-12"
                  />
                </div>
              </div>

              {/* Category Filter */}
              <div className="md:w-48">
                <label htmlFor="category-filter" className="label-heritage">
                  Category
                </label>
                <select
                  id="category-filter"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="select-heritage"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div className="md:w-40">
                <label htmlFor="status-filter" className="label-heritage">
                  Status
                </label>
                <select
                  id="status-filter"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as any)}
                  className="select-heritage"
                >
                  <option value="All">All</option>
                  <option value="Active">Active</option>
                  <option value="Withdrawn">Withdrawn</option>
                  <option value="Superseded">Superseded</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results Count */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="font-body text-text-secondary">
              Showing <span className="font-semibold text-foreground">{filteredStandards.length}</span> of {MOCK_STANDARDS.length} standards
            </p>
            <div className="flex items-center gap-2">
              <label htmlFor="standards-sort" className="font-label text-xs text-text-muted">
                Sort by:
              </label>
              <select
                id="standards-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="select-heritage w-auto py-2 min-h-[40px] text-sm"
              >
                <option value="number">IS Number</option>
                <option value="title">Title</option>
                <option value="category">Category</option>
                <option value="revision">Revision Year</option>
              </select>
            </div>
          </div>

          {/* Standards Table */}
          <div className="card-heritage overflow-x-auto">
            <table className="w-full" role="table">
              <thead>
                <tr className="border-b-2 border-border bg-parchment/50">
                  <th className="text-left px-4 py-3 font-label text-xs sm:text-sm font-semibold text-text-secondary uppercase tracking-wider">
                    IS Number
                  </th>
                  <th className="text-left px-4 py-3 font-label text-xs sm:text-sm font-semibold text-text-secondary uppercase tracking-wider">
                    Title
                  </th>
                  <th className="text-left px-4 py-3 font-label text-xs sm:text-sm font-semibold text-text-secondary uppercase tracking-wider hidden md:table-cell">
                    Category
                  </th>
                  <th className="text-left px-4 py-3 font-label text-xs sm:text-sm font-semibold text-text-secondary uppercase tracking-wider hidden lg:table-cell">
                    Revision
                  </th>
                  <th className="text-left px-4 py-3 font-label text-xs sm:text-sm font-semibold text-text-secondary uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left px-4 py-3 font-label text-xs sm:text-sm font-semibold text-text-secondary uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredStandards.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center">
                      <WarliIllustration scene="question" size="lg" color="muted" className="mx-auto mb-3" />
                      <p className="font-body text-text-secondary">
                        {searchQuery || selectedCategory !== "All" || selectedStatus !== "All"
                          ? "No standards match your filters. Try adjusting your search."
                          : "No standards available."}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredStandards.map((standard) => (
                    <tr
                      key={standard.isNumber}
                      className="border-b border-border/50 hover:bg-gold-pale/30 transition-colors"
                    >
                      <td className="px-4 py-4 font-heading font-medium text-foreground whitespace-nowrap">
                        {standard.isNumber}
                      </td>
                      <td className="px-4 py-4 font-body text-text-primary max-w-xs truncate" title={standard.title}>
                        {standard.title}
                      </td>
                      <td className="px-4 py-4 font-body text-sm text-text-secondary hidden md:table-cell">
                        {standard.category}
                      </td>
                      <td className="px-4 py-4 font-label text-sm text-text-secondary hidden lg:table-cell">
                        {standard.revision}
                      </td>
                      <td className="px-4 py-4">
                        <span className={cn("badge-heritage", STATUS_COLORS[standard.status])}>
                          {standard.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <Link
                            href={`/assistant?q=${encodeURIComponent(`Explain ${standard.isNumber} (${standard.title})`)}`}
                            className="font-label text-sm text-gold hover:text-gold-hover"
                          >
                            Ask AI
                          </Link>
                          <a
                            href="https://www.bis.gov.in"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-label text-sm text-text-secondary hover:text-text-primary"
                          >
                            Official ↗
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Demo Notice */}
          <p className="font-label text-xs text-text-muted text-center mt-8 pt-4 border-t border-border/50">
            Sample directory — Verify live standards data on ManakOnline &amp; bis.gov.in
          </p>
        </div>

        {/* Full-bleed Footer */}
        <Footer />
      </main>
    </div>
  );
}
