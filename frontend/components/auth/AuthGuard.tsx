"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const PUBLIC_ROUTES = new Set(["/entry", "/login", "/register"]);

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isGuest, isLoading } = useAuth();
  const { t } = useLanguage();

  const isPublic = PUBLIC_ROUTES.has(pathname);

  useEffect(() => {
    if (isLoading) return;
    if (!user && !isGuest && !isPublic) {
      router.replace("/entry");
    } else if (user && isPublic) {
      router.replace("/assistant");
    } else if (isGuest && pathname === "/entry") {
      router.replace("/");
    }
  }, [user, isGuest, isLoading, isPublic, pathname, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="font-body text-sm text-muted-foreground">{t("common.loading")}</p>
      </div>
    );
  }

  if (!user && !isGuest && !isPublic) {
    return null;
  }

  return <>{children}</>;
}
