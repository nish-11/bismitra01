"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ToranBanner } from "@/components/home/ToranDecoration";
import { JaaliCorner } from "@/components/ui";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/auth/AuthContext";

export default function RegisterPage() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();
  const { registerWithEmail, isConfigured } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isValidEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isConfigured) {
      setError(t("auth.firebaseNotConfigured"));
      return;
    }
    if (!fullName.trim()) {
      setError(t("auth.invalidName"));
      return;
    }
    if (!isValidEmail(email)) {
      setError(t("auth.invalidEmail"));
      return;
    }
    if (password.length < 6) {
      setError(t("auth.passwordTooShort"));
      return;
    }
    if (password !== confirmPassword) {
      setError(t("auth.passwordMismatch"));
      return;
    }

    setLoading(true);
    try {
      await registerWithEmail(fullName, email, password);
      router.replace("/assistant");
    } catch (err: any) {
      setError(err?.message || t("error.serverDesc"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <ToranBanner />
      <Header language={language} onLanguageChange={setLanguage} showMenuButton={false} />

      <main className="flex-1 flex items-center justify-center py-10 px-4">
        <JaaliCorner position="all" size="sm" opacity={0.3} className="w-full max-w-md">
          <div className="card-paper p-6 sm:p-8 rounded-xl border border-gold/50 shadow-card">
            <div className="text-center mb-6">
              <span className="section-label inline-block mb-2">{t("auth.register")}</span>
              <h1 className="font-heading text-2xl sm:text-3xl font-bold text-foreground mb-1.5">
                {t("auth.registerTitle")}
              </h1>
              <p className="font-body text-sm text-text-secondary">
                {t("auth.registerSubtitle")}
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-label text-xs font-semibold text-foreground mb-1.5">
                  {t("auth.fullName")}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t("auth.fullNamePlaceholder")}
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-gold/50"
                  required
                />
              </div>

              <div>
                <label className="block font-label text-xs font-semibold text-foreground mb-1.5">
                  {t("auth.email")}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("auth.emailPlaceholder")}
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-gold/50"
                  required
                />
              </div>

              <div>
                <label className="block font-label text-xs font-semibold text-foreground mb-1.5">
                  {t("auth.password")}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("auth.passwordPlaceholder")}
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-gold/50"
                  required
                />
              </div>

              <div>
                <label className="block font-label text-xs font-semibold text-foreground mb-1.5">
                  {t("auth.confirmPassword")}
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t("auth.confirmPasswordPlaceholder")}
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-gold/50"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-2.5 text-sm font-semibold disabled:opacity-60"
              >
                {loading ? t("auth.registering") : t("auth.register")}
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-border/60 text-center text-sm text-text-secondary">
              {t("auth.haveAccount")}{" "}
              <Link href="/login" className="text-kumkum font-semibold hover:underline">
                {t("auth.login")}
              </Link>
            </div>
          </div>
        </JaaliCorner>
      </main>

      <Footer />
    </div>
  );
}
