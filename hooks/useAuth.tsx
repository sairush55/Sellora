"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User } from "@/types/auth";
import { authService } from "@/services/authService";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string; info?: string }>;
  loginDemo: (tenantId?: string, replaceRoute?: boolean) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      setIsLoading(false);
    } else {
      authService.restoreSession().then((restored) => {
        if (!active) return;
        setUser(restored);
        setIsLoading(false);
      });
    }
    let subscription: { unsubscribe: () => void } | null = null;
    if (isSupabaseConfigured && supabase) {
      const { data } = supabase.auth.onAuthStateChange((event) => {
        if (!active) return;
        if (event === "SIGNED_OUT") {
          setUser((prev) => {
            if (prev?.shopId?.startsWith("shop-ravi") || prev?.shopId?.startsWith("shop-kumar") || prev?.shopId?.startsWith("shop-fresh")) {
              return prev;
            }
            return null;
          });
        } else if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
          authService.restoreSession().then((restored) => {
            if (active && restored) setUser(restored);
          });
        }
      });
      subscription = data.subscription;
    }

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    const { user, error } = await authService.signIn(email, password);
    if (error) {
      setIsLoading(false);
      return { success: false, error: error.message };
    }
    setUser(user);
    setIsLoading(false);
    return { success: true };
  };

  const signup = async (email: string, password: string, name: string) => {
    setIsLoading(true);
    const { user, error, info } = await authService.signUp(email, password, name);
    if (error) {
      setIsLoading(false);
      return { success: false, error: error.message };
    }
    if (!user) {
      setIsLoading(false);
      return {
        success: false,
        info: info || "Please check your email inbox to confirm your account before signing in.",
      };
    }
    setUser(user);
    setIsLoading(false);
    return { success: true };
  };

  const loginDemo = async (tenantId?: string, replaceRoute: boolean = false) => {
    const demoUser = await authService.signInDemo(tenantId);
    setUser(demoUser);
    setIsLoading(false);
    if (replaceRoute) {
      router.replace("/dashboard");
    } else {
      router.push("/dashboard");
    }
  };

  const logout = async () => {
    await authService.signOut();
    setUser(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        signup,
        loginDemo,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
