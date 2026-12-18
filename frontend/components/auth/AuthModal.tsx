"use client";

import React, { useState, useEffect } from "react";
import { JaaliCorner } from "@/components/ui";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/auth/AuthContext";

export function AuthModal() {
  const { t } = useLanguage();
  const {
    isAuthModalOpen,
    authModalMode,
    closeAuthModal,
    setAuthModalMode,
    loginWithEmail,
    registerWithEmail,
    resetPassword,
    loginWithGoogle,
    enterAsGuest,
    isConfigured,
  } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    setSuccessMsg(null);
  }, [authModalMode, isAuthModalOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isAuthModalOpen) closeAuthModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  const isValidEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const getFirebaseErrorMessage = (err: any): string => {
    const code = err?.code || "";
    switch (code) {
      case "auth/email-already-in-use":
        return t("auth.errEmailInUse");
      case "auth/invalid-email":
        return t("auth.errInvalidEmail");
      case "auth/weak-password":
        return t("auth.errWeakPassword");
      case "auth/wrong-password":
      case "auth/invalid-credential":
        return t("auth.errWrongPassword");
      case "auth/user-not-found":
        return t("auth.errUserNotFound");
      case "auth/popup-closed-by-user":
        return t("auth.errPopupClosed");
      case "auth/network-request-failed":
        return t("auth.errNetwork");
      case "auth/too-many-requests":
        return t("auth.errTooMany");
      default:
        return err?.message || t("error.serverDesc");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!isConfigured) {
      if (process.env.NODE_ENV === "development") {
        console.warn("Firebase Authentication is not configured. Add NEXT_PUBLIC_FIREBASE_* keys to frontend/.env.local.");
      }
      setError(t("auth.firebaseNotConfigured"));
      return;
    }

    if (!isValidEmail(email)) {
      setError(t("auth.invalidEmail"));
      return;
    }

    if (authModalMode === "reset") {
      setLoading(true);
      try {
        await resetPassword(email);
        setSuccessMsg(t("auth.resetSent"));
      } catch (err: any) {
        setError(getFirebaseErrorMessage(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (password.length < 6) {
      setError(t("auth.passwordTooShort"));
      return;
    }

    if (authModalMode === "register") {
      if (!fullName.trim()) {
        setError(t("auth.invalidName"));
        return;
      }
      if (password !== confirmPassword) {
        setError(t("auth.passwordMismatch"));
        return;
      }
    }

    setLoading(true);
    try {
      if (authModalMode === "login") {
        await loginWithEmail(email, password);
      } else {
        await registerWithEmail(fullName, email, password);
      }
    } catch (err: any) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    if (!isConfigured) {
      if (process.env.NODE_ENV === "development") {
        console.warn("Firebase Authentication is not configured. Add NEXT_PUBLIC_FIREBASE_* keys to frontend/.env.local.");
      }
      setError(t("auth.firebaseNotConfigured"));
      return;
    }
    setLoading(true);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
    >
      <JaaliCorner position="all" size="sm" opacity={0.3} className="w-full max-w-md relative">
        <div className="card-paper p-6 sm:p-8 rounded-xl border border-gold/50 shadow-xl relative max-h-[90vh] overflow-y-auto">
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label={t("common.close")}
            className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-text-secondary hover:text-foreground hover:bg-gold-pale/60 transition-colors"
          >
            ✕
          </button>

          <div className="text-center mb-5">
            <span className="section-label inline-block mb-2">
              {authModalMode === "login"
                ? t("auth.login")
                : authModalMode === "register"
                ? t("auth.register")
                : t("auth.forgotPassword")}
            </span>
            <h2 className="font-heading text-2xl font-bold text-foreground mb-1">
              {authModalMode === "login"
                ? t("auth.loginTitle")
                : authModalMode === "register"
                ? t("auth.registerTitle")
                : t("auth.resetTitle")}
            </h2>
            <p className="font-body text-sm text-text-secondary">
              {authModalMode === "login"
                ? t("auth.loginSubtitle")
                : authModalMode === "register"
                ? t("auth.registerSubtitle")
                : t("auth.resetSubtitle")}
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

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {authModalMode === "register" && (
              <div>
                <label className="block font-label text-xs font-semibold text-foreground mb-1">
                  {t("auth.fullName")}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t("auth.fullNamePlaceholder")}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-gold/50"
                  required
                />
              </div>
            )}

            <div>
              <label className="block font-label text-xs font-semibold text-foreground mb-1">
                {t("auth.email")}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("auth.emailPlaceholder")}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-gold/50"
                required
              />
            </div>

            {authModalMode !== "reset" && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-label text-xs font-semibold text-foreground">
                    {t("auth.password")}
                  </label>
                  {authModalMode === "login" && (
                    <button
                      type="button"
                      onClick={() => setAuthModalMode("reset")}
                      className="text-xs text-kumkum hover:underline"
                    >
                      {t("auth.forgotPassword")}
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("auth.passwordPlaceholder")}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-gold/50"
                  required
                />
              </div>
            )}

            {authModalMode === "register" && (
              <div>
                <label className="block font-label text-xs font-semibold text-foreground mb-1">
                  {t("auth.confirmPassword")}
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t("auth.confirmPasswordPlaceholder")}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-gold/50"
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
                ? authModalMode === "login"
                  ? t("auth.loggingIn")
                  : authModalMode === "register"
                  ? t("auth.registering")
                  : t("auth.sendingResetLink")
                : authModalMode === "login"
                ? t("auth.login")
                : authModalMode === "register"
                ? t("auth.register")
                : t("auth.sendResetLink")}
            </button>
          </form>

          {authModalMode !== "reset" && (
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

          <div className="mt-5 pt-4 border-t border-border/60 text-center text-xs sm:text-sm text-text-secondary space-y-2.5">
            <div>
              {authModalMode === "login" ? (
                <>
                  {t("auth.noAccount")}{" "}
                  <button
                    type="button"
                    onClick={() => setAuthModalMode("register")}
                    className="text-kumkum font-semibold hover:underline"
                  >
                    {t("auth.register")}
                  </button>
                </>
              ) : (
                <>
                  {t("auth.haveAccount")}{" "}
                  <button
                    type="button"
                    onClick={() => setAuthModalMode("login")}
                    className="text-kumkum font-semibold hover:underline"
                  >
                    {t("auth.login")}
                  </button>
                </>
              )}
            </div>
            <div>
              <button
                type="button"
                onClick={enterAsGuest}
                className="text-xs text-muted-foreground hover:text-foreground underline"
              >
                {t("auth.continueAsGuest")}
              </button>
            </div>
          </div>
        </div>
      </JaaliCorner>
    </div>
  );
}
