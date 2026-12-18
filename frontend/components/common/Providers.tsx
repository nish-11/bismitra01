"use client";

import React from "react";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { AuthProvider } from "@/lib/auth/AuthContext";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { AuthModal } from "@/components/auth/AuthModal";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <AuthProvider>
        <AuthGuard>{children}</AuthGuard>
        <AuthModal />
      </AuthProvider>
    </LanguageProvider>
  );
}
