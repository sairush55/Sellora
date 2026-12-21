"use client";

import React from "react";
import Link from "next/link";
import { SelloraLogo } from "../branding/SelloraLogo";
import { useLanguage } from "@/hooks/useLanguage";

export function LandingFooter() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-[#E2E8F0] bg-[#F8FAFC] pt-14 pb-24 sm:pb-14">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between gap-10 pb-10 border-b border-[#E2E8F0]">
          <div className="max-w-sm">
            <SelloraLogo size="sm" />
            <p className="mt-4 text-sm text-[#475569] leading-[1.6]">
              {t.landing.footerDesc}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 sm:gap-12 text-sm">
            <div>
              <h2 className="text-sm font-semibold text-[#0F172A] mb-3">Product</h2>
              <ul className="space-y-2.5 text-[#475569]">
                <li>
                  <Link href="/#how-it-works" className="py-1 inline-block hover:text-[#0F172A] transition-colors">
                    {t.landing.navHowItWorks}
                  </Link>
                </li>
                <li>
                  <Link href="/#features" className="py-1 inline-block hover:text-[#0F172A] transition-colors">
                    {t.landing.navFeatures}
                  </Link>
                </li>
                <li>
                  <Link href="/#faq" className="py-1 inline-block hover:text-[#0F172A] transition-colors">
                    {t.landing.navFaq}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-[#0F172A] mb-3">Shop Access</h2>
              <ul className="space-y-2.5 text-[#475569]">
                <li>
                  <Link href="/demo" className="py-1 inline-block font-semibold text-[#0F172A] hover:underline">
                    {t.common.tryDemoStore}
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="py-1 inline-block hover:text-[#0F172A] transition-colors">
                    Shop Login
                  </Link>
                </li>
                <li>
                  <Link href="/signup" className="py-1 inline-block hover:text-[#0F172A] transition-colors">
                    {t.common.registerShop}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-[#0F172A] mb-3">Trust &amp; Info</h2>
              <ul className="space-y-2.5 text-[#475569]">
                <li>
                  <Link href="/privacy" className="py-1 inline-block hover:text-[#0F172A] transition-colors">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="py-1 inline-block hover:text-[#0F172A] transition-colors">
                    Terms
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="py-1 inline-block hover:text-[#0F172A] transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#475569]">
          <p>{t.landing.footerBuilt}</p>
          <p>{t.landing.footerTag}</p>
        </div>
      </div>
    </footer>
  );
}
