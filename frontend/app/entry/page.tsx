"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ToranBanner } from "@/components/home/ToranDecoration";
import { JaaliCorner } from "@/components/ui";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/auth/AuthContext";

export default function EntryPage() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();
  const { enterAsGuest } = useAuth();

  const handleGuest = () => {
    enterAsGuest();
    router.replace("/");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <ToranBanner />
      <Header language={language} onLanguageChange={setLanguage} showMenuButton={false} />

      <main className="flex-1 flex items-center justify-center py-10 px-4">
        <JaaliCorner position="all" size="sm" opacity={0.3} className="w-full max-w-md">
          <div className="card-paper p-6 sm:p-8 rounded-xl border border-gold/50 shadow-card text-center">
            <span className="section-label inline-block mb-2">{t("brand.name")}</span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-foreground mb-2">
              {t("brand.tagline")}
            </h1>
            <p className="font-body text-sm text-text-secondary mb-6">
              {t("home.subtitle")}
            </p>

            <div className="space-y-3">
              <Link
                href="/register"
                className="btn-primary w-full py-3 text-sm font-semibold inline-flex items-center justify-center no-underline"
              >
                {t("auth.register")}
              </Link>

              <Link
                href="/login"
                className="w-full py-3 px-4 rounded-lg border border-kumkum/50 text-kumkum text-sm font-semibold hover:bg-kumkum/10 transition-colors inline-flex items-center justify-center no-underline"
              >
                {t("auth.login")}
              </Link>

              <button
                type="button"
                onClick={handleGuest}
                className="w-full py-3 px-4 rounded-lg border border-border bg-parchment hover:bg-gold-pale/50 text-sm font-medium text-foreground transition-colors"
              >
                {t("auth.continueAsGuest")}
              </button>
            </div>
          </div>
        </JaaliCorner>
      </main>

      <Footer />
    </div>
  );
}
