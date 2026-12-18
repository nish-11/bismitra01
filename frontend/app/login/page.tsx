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

export default function LoginPage() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();
  const { loginWithEmail, resetPassword, loginWithGoogle, isConfigured } = useAuth();

  const [mode, setMode] = useState<"login" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isValidEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!isConfigured) {
      setError(t("auth.firebaseNotConfigured"));
      return;
    }
    if (!isValidEmail(email)) {
      setError(t("auth.invalidEmail"));
      return;
    }

    if (mode === "reset") {
      setLoading(true);
      try {
        await resetPassword(email);
        setSuccessMsg(t("auth.resetSent"));
      } catch (err: any) {
        setError(err?.message || t("error.serverDesc"));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (password.length < 6) {
      setError(t("auth.passwordTooShort"));
      return;
    }

    setLoading(true);
    try {
      await loginWithEmail(email, password);
      router.replace("/assistant");
    } catch (err: any) {
      setError(err?.message || t("error.serverDesc"));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      await loginWithGoogle();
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
              <span className="section-label inline-block mb-2">
                {mode === "login" ? t("auth.login") : t("auth.forgotPassword")}
              </span>
              <h1 className="font-heading text-2xl sm:text-3xl font-bold text-foreground mb-1.5">
                {mode === "login" ? t("auth.loginTitle") : t("auth.resetTitle")}
              </h1>
              <p className="font-body text-sm text-text-secondary">
                {mode === "login" ? t("auth.loginSubtitle") : t("auth.resetSubtitle")}
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm">
                {error}
              </div>
            )}
            {successMsg && (
              <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm">
                {successMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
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

              {mode === "login" && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block font-label text-xs font-semibold text-foreground">
                      {t("auth.password")}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode("reset");
                        setError(null);
                        setSuccessMsg(null);
                      }}
                      className="text-xs text-kumkum hover:underline"
                    >
                      {t("auth.forgotPassword")}
                    </button>
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t("auth.passwordPlaceholder")}
                    className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-gold/50"
                    required
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-2.5 text-sm font-semibold disabled:opacity-60"
              >
                {loading
                  ? mode === "login"
                    ? t("auth.loggingIn")
                    : t("auth.sendingResetLink")
                  : mode === "login"
                  ? t("auth.login")
                  : t("auth.sendResetLink")}
              </button>
            </form>

            {mode === "login" && isConfigured && (
              <>
                <div className="flex items-center gap-3 my-4">
                  <div className="flex-1 h-px bg-border/70" />
                  <span className="text-xs text-muted-foreground uppercase">{t("auth.or")}</span>
                  <div className="flex-1 h-px bg-border/70" />
                </div>

                <button
                  type="button"
                  onClick={handleGoogle}
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-lg border border-border bg-parchment hover:bg-gold-pale/50 text-sm font-medium text-foreground transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <span>G</span>
                  <span>{t("auth.continueWithGoogle")}</span>
                </button>
              </>
            )}

            <div className="mt-6 pt-4 border-t border-border/60 text-center text-sm text-text-secondary">
              {mode === "login" ? (
                <>
                  {t("auth.noAccount")}{" "}
                  <Link href="/register" className="text-kumkum font-semibold hover:underline">
                    {t("auth.register")}
                  </Link>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError(null);
                    setSuccessMsg(null);
                  }}
                  className="text-kumkum font-semibold hover:underline"
                >
                  {t("auth.backToLogin")}
                </button>
              )}
            </div>
          </div>
        </JaaliCorner>
      </main>

      <Footer />
    </div>
  );
}
