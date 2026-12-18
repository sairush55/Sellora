import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Use | SELLORA",
  description: "Simple terms for using SELLORA during early access.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF7] text-[#1A1A1A]">
      <LandingNavbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5F6368] hover:text-[#1A1A1A] min-h-[44px] mb-6"
        >
          <ArrowLeft strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
          <span>Back to home</span>
        </Link>

        <h1 className="text-[36px] sm:text-[44px] font-bold tracking-[-0.02em] leading-[1.12] mb-4">
          Terms of Use
        </h1>
        <p className="text-base text-[#5F6368] leading-[1.6] mb-10">
          Simple terms for testing and using SELLORA in early access.
        </p>

        <div className="space-y-6">
          <section className="surface-card p-6 sm:p-7 space-y-2">
            <h2 className="text-xl font-bold">1. Early-access service</h2>
            <p className="text-base text-[#5F6368] leading-[1.6]">
              SELLORA is currently provided free during early access. Features, design, and storage options may change as feedback comes in from real retail shops.
            </p>
          </section>

          <section className="surface-card p-6 sm:p-7 space-y-2">
            <h2 className="text-xl font-bold">2. Merchant responsibility</h2>
            <p className="text-base text-[#5F6368] leading-[1.6]">
              You are responsible for verifying extracted supplier invoice numbers, selling prices, stock counts, and any optional GST rates applied on customer bills before issuing receipts or filing taxes.
            </p>
          </section>

          <section className="surface-card p-6 sm:p-7 space-y-2">
            <h2 className="text-xl font-bold">3. Backups</h2>
            <p className="text-base text-[#5F6368] leading-[1.6]">
              Please keep regular CSV exports of your stock and sales records while browser local storage is used for shop data.
            </p>
          </section>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
