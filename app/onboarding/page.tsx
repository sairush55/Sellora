"use client";

import React from "react";
import Link from "next/link";
import { SelloraLogo } from "@/components/branding/SelloraLogo";
import { StepWizard } from "@/components/onboarding/StepWizard";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { ArrowRight } from "lucide-react";

export default function OnboardingPage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col justify-between py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1200px] mx-auto w-full flex items-center justify-between pb-6 border-b border-[#E2E8F0]">
          <Link href="/" className="min-h-[44px] inline-flex items-center">
            <SelloraLogo size="sm" />
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-xs text-[#475569] hidden sm:inline-block">
              Shop Setup Wizard
            </span>
            <Link
              href="/dashboard"
              className="min-h-[44px] px-3 rounded-xl text-xs font-bold text-[#0F172A] hover:bg-white border border-transparent hover:border-[#E2E8F0] inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Skip to Dashboard</span>
              <ArrowRight strokeWidth={1.5} className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="flex-1 max-w-[1200px] mx-auto w-full py-10">
          <div className="text-center max-w-lg mx-auto mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-[-0.02em]">
              Let&apos;s configure your store
            </h1>
            <p className="mt-2 text-sm text-[#475569]">
              Complete these 4 quick steps to prepare your billing counter and stock list.
            </p>
          </div>

          <StepWizard />
        </div>

        <div className="max-w-[1200px] mx-auto w-full pt-6 border-t border-[#E2E8F0] text-center text-xs text-[#475569]">
          All settings can be changed later in Shop Settings
        </div>
      </div>
    </ProtectedRoute>
  );
}
