"use client";

import React, { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter, usePathname } from "next/navigation";
import { SelloraLogo } from "../branding/SelloraLogo";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, loginDemo } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const isDemoParam =
        typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("demo") === "true";
      if (isDemoParam) {
        loginDemo("shop-ravi-stores", true);
        return;
      }
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isAuthenticated, isLoading, router, pathname, loginDemo]);

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#F8FAFC]">
        <SelloraLogo size="md" showTagline={false} />
        <div className="mt-4 flex items-center gap-2 text-xs text-[#475569] font-mono">
          <div className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-pulse" />
          Authenticating terminal session...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
