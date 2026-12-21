"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, ArrowLeft } from "lucide-react";
import { SelloraLogo } from "@/components/branding/SelloraLogo";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error boundary:", error);
  }, [error]);

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col items-center justify-center px-4 py-12">
      <div className="mb-8">
        <SelloraLogo size="md" showTagline={false} />
      </div>

      <div className="surface-card max-w-md w-full p-8 text-center space-y-5">
        <div className="mx-auto w-12 h-12 rounded-2xl bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center">
          <AlertTriangle strokeWidth={1.5} className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#0F172A]">
          Something went wrong
        </h1>
        <p className="text-base text-[#475569] leading-[1.6]">
          Please try reloading this screen. Your saved shop bills and inventory remain intact in this browser.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-sm font-semibold text-white shadow-accent inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] text-sm font-semibold text-[#0F172A] inline-flex items-center justify-center gap-2 transition-colors"
          >
            <ArrowLeft strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
            <span>Back Home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
