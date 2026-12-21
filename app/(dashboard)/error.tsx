"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, LayoutDashboard } from "lucide-react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard route error:", error);
  }, [error]);

  return (
    <div className="flex items-center justify-center py-16 px-4">
      <div className="surface-card max-w-md w-full p-8 text-center space-y-5">
        <div className="mx-auto w-12 h-12 rounded-2xl bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center">
          <AlertTriangle strokeWidth={1.5} className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold tracking-[-0.02em] text-[#0F172A]">
          Could not load this view
        </h1>
        <p className="text-sm text-[#475569] leading-relaxed">
          An unexpected issue interrupted loading this section. Retry now or return to the dashboard.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="button"
            onClick={() => reset()}
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-sm font-semibold text-white shadow-accent inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
            <span>Reload View</span>
          </button>
          <Link
            href="/dashboard"
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] text-sm font-semibold text-[#0F172A] inline-flex items-center justify-center gap-2 transition-colors"
          >
            <LayoutDashboard strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
            <span>Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
