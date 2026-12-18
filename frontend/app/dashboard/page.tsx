"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ToranBanner } from "@/components/home/ToranDecoration";
import { JaaliCorner } from "@/components/ui";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/auth/AuthContext";

export default function DashboardPage() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();
  const { user, quota, isLoading, logout } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <ToranBanner />
        <Header language={language} onLanguageChange={setLanguage} showMenuButton={false} />
        <main className="flex-1 flex items-center justify-center py-12">
          <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <ToranBanner />
      <Header language={language} onLanguageChange={setLanguage} showMenuButton={false} />

      <main className="flex-1 container-heritage py-8 sm:py-12">
        <JaaliCorner position="all" size="sm" opacity={0.25} className="max-w-3xl mx-auto">
          <div className="card-paper p-6 sm:p-8 rounded-xl border border-gold/40 shadow-card">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-border/60">
              <div>
                <span className="section-label inline-block mb-1">{t("auth.dashboard")}</span>
                <h1 className="font-heading text-2xl sm:text-3xl font-bold text-foreground">
                  {t("auth.dashboardWelcome", { name: user.full_name })}
                </h1>
              </div>
              <button
                onClick={() => {
                  logout();
                  router.push("/");
                }}
                className="px-4 py-2 rounded-lg border border-kumkum/40 text-kumkum text-sm font-semibold hover:bg-kumkum/10 transition-colors self-start sm:self-auto"
              >
                {t("auth.logout")}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
              <div className="p-4 rounded-lg bg-parchment/70 border border-border/60">
                <h2 className="font-heading text-lg font-semibold text-foreground mb-3">
                  {t("auth.accountDetails")}
                </h2>
                <dl className="space-y-2 text-sm">
                  <div>
                    <dt className="text-muted-foreground">{t("auth.fullName")}</dt>
                    <dd className="font-medium text-foreground">{user.full_name}</dd>
                  </div>
                  {user.email && (
                    <div>
                      <dt className="text-muted-foreground">{t("auth.email")}</dt>
                      <dd className="font-medium text-foreground">{user.email}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-muted-foreground">{t("auth.accountStatus")}</dt>
                    <dd className="font-medium text-emerald-700">{t("auth.registeredUser")}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{t("auth.dailyAllowance")}</dt>
                    <dd className="font-medium text-foreground">{t("auth.questionsUsed", { used: quota.used, limit: quota.limit })}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{t("auth.questionsRemaining")}</dt>
                    <dd className="font-medium text-foreground">{quota.remaining} / {quota.limit}</dd>
                  </div>
                </dl>
              </div>

              <div className="p-4 rounded-lg bg-parchment/70 border border-border/60">
                <h2 className="font-heading text-lg font-semibold text-foreground mb-3">
                  {t("auth.quickLinks")}
                </h2>
                <div className="flex flex-col gap-2 text-sm">
                  <Link href="/assistant" className="text-kumkum font-medium hover:underline">
                    → {t("nav.assistant")}
                  </Link>
                  <Link href="/standards" className="text-kumkum font-medium hover:underline">
                    → {t("nav.standards")}
                  </Link>
                  <Link href="/qcos" className="text-kumkum font-medium hover:underline">
                    → {t("nav.qcos")}
                  </Link>
                  <Link href="/labs" className="text-kumkum font-medium hover:underline">
                    → {t("nav.labs")}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </JaaliCorner>
      </main>

      <Footer />
    </div>
  );
}
