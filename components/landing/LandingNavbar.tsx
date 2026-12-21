"use client";

import React from "react";
import Link from "next/link";
import { SelloraLogo } from "../branding/SelloraLogo";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";

export function LandingNavbar() {
  const { loginDemo } = useAuth();
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 left-0 right-0 z-50 border-b border-[#E2E8F0] bg-[#F8FAFC]/85 backdrop-blur-md">
      <nav
        aria-label="Primary navigation"
        className="max-w-[1200px] mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4"
      >
        <Link
          href="/"
          aria-label="SELLORA home"
          className="inline-flex items-center min-h-[44px] rounded-lg shrink-0"
        >
          <SelloraLogo size="sm" showTagline={false} iconOnly className="min-[390px]:hidden" />
          <SelloraLogo size="sm" showTagline={false} className="hidden min-[390px]:flex" />
        </Link>

        {/* 3 Clean Links */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[#475569]">
          <a href="#how-it-works" className="py-2 hover:text-[#0F172A] transition-colors">
            {t.landing.navHowItWorks}
          </a>
          <a href="#features" className="py-2 hover:text-[#0F172A] transition-colors">
            {t.landing.navFeatures}
          </a>
          <a href="#faq" className="py-2 hover:text-[#0F172A] transition-colors">
            {t.landing.navFaq}
          </a>
        </div>

        {/* Language Picker + Primary Cobalt Try Demo Button */}
        <div className="flex items-center gap-2 shrink-0">
          <LanguageSwitcher compact />
          <button
            type="button"
            onClick={() => loginDemo()}
            aria-label="Try Demo Store without login"
            className="min-h-[44px] px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.98] shadow-subtle transition-all duration-150 cursor-pointer shrink-0 whitespace-nowrap"
          >
            {t.common.tryDemo}
          </button>
        </div>
      </nav>
    </header>
  );
}
