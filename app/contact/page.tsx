import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { ArrowLeft, User, Store } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact & About | SELLORA",
  description: "About SELLORA and creator information.",
};

export default function ContactPage() {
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
          Contact &amp; About
        </h1>
        <p className="text-base text-[#5F6368] leading-[1.6] mb-10">
          Who builds SELLORA and how to try the live demo right away.
        </p>

        <div className="space-y-6">
          <section className="surface-card p-6 sm:p-8 space-y-4">
            <div className="w-11 h-11 rounded-2xl bg-[#FEF9C3] border border-[#FEF08A] text-[#1A1A1A] flex items-center justify-center">
              <User strokeWidth={1.5} className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-bold">Creator</h2>
            <p className="text-base text-[#1A1A1A] font-medium">
              Built by K Sai Rushyanth, B.Tech CSE student, SRM Ramapuram.
            </p>
            <p className="text-base text-[#5F6368] leading-[1.6]">
              Direct support email and WhatsApp contact details will be added here by the creator once published for early-access merchants.
            </p>
          </section>

          <section className="surface-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold">Want to explore the app now?</h2>
              <p className="text-sm text-[#5F6368] mt-1">
                Open the pre-loaded demo store in your browser with sample data.
              </p>
            </div>
            <Link
              href="/demo"
              className="min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold text-[#1A1A1A] bg-[#eab308] hover:bg-[#facc15] shadow-accent inline-flex items-center justify-center gap-2 shrink-0"
            >
              <Store strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
              <span>Try Demo Store</span>
            </Link>
          </section>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
