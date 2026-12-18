"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { auth, googleProvider, isFirebaseConfigured } from "./firebase";

export interface AuthUser {
  id: string;
  email: string | null;
  full_name: string;
}

export interface QuotaInfo {
  used: number;
  limit: number;
  remaining: number;
  ist_date?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  guestId: string;
  isGuest: boolean;
  enterAsGuest: () => void;
  quota: QuotaInfo;
  refreshQuota: () => Promise<void>;
  isLoading: boolean;
  isConfigured: boolean;
  isAuthModalOpen: boolean;
  authModalMode: "login" | "register" | "reset";
  openAuthModal: (mode?: "login" | "register" | "reset") => void;
  closeAuthModal: () => void;
  setAuthModalMode: (mode: "login" | "register" | "reset") => void;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (fullName: string, email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapFirebaseUser(fbUser: User): AuthUser {
  return {
    id: fbUser.uid,
    email: fbUser.email,
    full_name: fbUser.displayName || fbUser.email?.split("@")[0] || "BIS-mitra User",
  };
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const GUEST_ID_KEY = "bismitra_guest_id";

function getOrCreateGuestId(): string {
  if (typeof window === "undefined") return "guest-ssr";
  try {
    let gid = localStorage.getItem(GUEST_ID_KEY);
    if (!gid) {
      gid = `guest-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
      localStorage.setItem(GUEST_ID_KEY, gid);
    }
    return gid;
  } catch {
    return "guest-fallback";
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [guestId, setGuestId] = useState<string>("guest-ssr");
  const [isGuest, setIsGuest] = useState<boolean>(false);
  const [quota, setQuota] = useState<QuotaInfo>({ used: 0, limit: 5, remaining: 5 });
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"login" | "register" | "reset">("login");

  const refreshQuota = useCallback(async () => {
    const uid = user?.id || guestId;
    if (!uid || uid === "guest-ssr") return;
    const isReg = Boolean(user);
    try {
      const res = await fetch(
        `${API_BASE}/api/quota?user_id=${encodeURIComponent(uid)}&is_registered=${isReg}`
      );
      if (res.ok) {
        const data = await res.json();
        setQuota({
          used: data.used ?? 0,
          limit: data.limit ?? (isReg ? 30 : 5),
          remaining: data.remaining ?? (isReg ? 30 : 5),
          ist_date: data.ist_date,
        });
      }
    } catch {
      setQuota((prev) => ({
        ...prev,
        limit: isReg ? 30 : 5,
        remaining: Math.max(0, (isReg ? 30 : 5) - prev.used),
      }));
    }
  }, [user, guestId]);

  useEffect(() => {
    setGuestId(getOrCreateGuestId());
    try {
      if (localStorage.getItem("bismitra_is_guest") === "true") {
        setIsGuest(true);
      }
    } catch {
      // ignore
    }
  }, []);

  const enterAsGuest = useCallback(() => {
    setIsGuest(true);
    try {
      localStorage.setItem("bismitra_is_guest", "true");
    } catch {
      // ignore
    }
    setIsAuthModalOpen(false);
  }, []);

  const transferGuestHistory = useCallback(
    async (targetUserId: string) => {
      if (!guestId || guestId === "guest-ssr") return;
      try {
        await fetch(`${API_BASE}/api/conversations/transfer`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ guest_id: guestId, target_user_id: targetUserId }),
        });
      } catch {
        // non-blocking
      }
    },
    [guestId]
  );

  useEffect(() => {
    refreshQuota();
  }, [refreshQuota]);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setIsLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setUser(fbUser ? mapFirebaseUser(fbUser) : null);
      setIsLoading(false);
    });
    return () => unsub();
  }, []);

  const openAuthModal = useCallback((mode: "login" | "register" | "reset" = "login") => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
  }, []);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error("Firebase Authentication is not configured.");
    }
    await signInWithEmailAndPassword(auth, email.trim(), password);
    setIsAuthModalOpen(false);
  }, []);

  const registerWithEmail = useCallback(async (fullName: string, email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error("Firebase Authentication is not configured.");
    }
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (fullName.trim()) {
      await updateProfile(cred.user, { displayName: fullName.trim() });
      setUser(mapFirebaseUser(cred.user));
    }
    setIsAuthModalOpen(false);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error("Firebase Authentication is not configured.");
    }
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const loginWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      throw new Error("Firebase Google Sign-In is not configured.");
    }
    await signInWithPopup(auth, googleProvider);
    setIsAuthModalOpen(false);
  }, []);

  const logout = useCallback(async () => {
    if (auth) {
      await signOut(auth);
    }
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        guestId,
        isGuest,
        enterAsGuest,
        quota,
        refreshQuota,
        isLoading,
        isConfigured: isFirebaseConfigured,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        setAuthModalMode,
        loginWithEmail,
        registerWithEmail,
        resetPassword,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    return {
      user: null,
      guestId: "guest-ssr",
      isGuest: false,
      enterAsGuest: () => {},
      quota: { used: 0, limit: 5, remaining: 5 },
      refreshQuota: async () => {},
      isLoading: false,
      isConfigured: false,
      isAuthModalOpen: false,
      authModalMode: "login",
      openAuthModal: () => {},
      closeAuthModal: () => {},
      setAuthModalMode: () => {},
      loginWithEmail: async () => {},
      registerWithEmail: async () => {},
      resetPassword: async () => {},
      loginWithGoogle: async () => {},
      logout: async () => {},
    };
  }
  return ctx;
}
