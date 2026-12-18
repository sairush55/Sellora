import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | SELLORA",
  description: "How SELLORA handles account sign-in and shop workspace data.",
};

export default function PrivacyPage() {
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
          Privacy Policy
        </h1>
        <p className="text-base text-[#5F6368] leading-[1.6] mb-10">
          Plain-language summary of how SELLORA handles your shop information today.
        </p>

        <div className="space-y-6">
          <section className="surface-card p-6 sm:p-7 space-y-2">
            <h2 className="text-xl font-bold">1. Account sign-in details</h2>
            <p className="text-base text-[#5F6368] leading-[1.6]">
              When you register a shop, your email and password are handled through Supabase Authentication along with your shop name so you can sign in cleanly.
            </p>
          </section>

          <section className="surface-card p-6 sm:p-7 space-y-2">
            <h2 className="text-xl font-bold">2. Shop stock and billing records</h2>
            <p className="text-base text-[#5F6368] leading-[1.6]">
              Products, supplier entries, and bills inside your signed-in workspace are stored in your browser&apos;s local storage under your shop ID. New merchant accounts start empty and are kept separate from the sample demo store.
            </p>
          </section>

          <section className="surface-card p-6 sm:p-7 space-y-2">
            <h2 className="text-xl font-bold">3. Supplier PDF invoice uploads</h2>
            <p className="text-base text-[#5F6368] leading-[1.6]">
              If you upload a supplier PDF bill, the file is read temporarily on the server only to extract line items, quantities, and purchase costs back to your review table.
            </p>
          </section>

          <section className="surface-card p-6 sm:p-7 space-y-2">
            <h2 className="text-xl font-bold">4. Exporting or clearing your data</h2>
            <p className="text-base text-[#5F6368] leading-[1.6]">
              You can export your inventory and sales reports as CSV files anytime. Because current shop records live in browser storage, clearing site storage in your browser permanently removes local records on that device.
            </p>
          </section>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
