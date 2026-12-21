import React from "react";
import Link from "next/link";
import { ArrowLeft, Store } from "lucide-react";
import { SelloraLogo } from "@/components/branding/SelloraLogo";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col items-center justify-center px-4 py-12">
      <div className="mb-8">
        <SelloraLogo size="md" showTagline={false} />
      </div>

      <div className="surface-card max-w-md w-full p-8 text-center space-y-5">
        <span className="inline-block px-3 py-1 rounded-full bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] text-xs font-semibold uppercase tracking-wider">
          404 — Page Not Found
        </span>
        <h1 className="text-3xl font-bold tracking-[-0.02em] text-[#0F172A]">
          This page could not be found.
        </h1>
        <p className="text-base text-[#475569] leading-[1.6]">
          The link may have moved or the address was typed wrongly. Return home or open the demo store.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            href="/"
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-[#E2E8F0] hover:bg-zinc-50 text-sm font-semibold text-[#0F172A] inline-flex items-center justify-center gap-2 transition-colors"
          >
            <ArrowLeft strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
            <span>Back Home</span>
          </Link>
          <Link
            href="/demo"
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-sm font-semibold text-white shadow-accent inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Store strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
            <span>Try Demo</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
