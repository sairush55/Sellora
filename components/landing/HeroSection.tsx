"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { CountUp } from "@/components/ui/CountUp";
import { formatINR } from "@/lib/utils";
import {
  ArrowRight,
  Store,
  AlertTriangle,
  Receipt,
  TrendingUp,
  Boxes,
  CheckCircle2,
} from "lucide-react";

export function HeroSection() {
  const { loginDemo } = useAuth();
  const { t } = useLanguage();

  return (
    <section className="relative w-full pt-12 sm:pt-16 lg:pt-24 pb-16 sm:pb-24 bg-[#F8FAFC] overflow-hidden">
      {/* Subtle Cobalt Glow & Faint 24px Dot Grid */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <div className="hidden sm:block absolute -top-10 left-1/2 -translate-x-1/2 w-[34rem] sm:w-[48rem] h-[24rem] glow-accent blur-[130px] opacity-60" />
        <div className="absolute inset-0 bg-dot-pattern-light opacity-70" />
      </div>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Centered Hero Copy (immediately visible for instant LCP) */}
        <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-hero text-[#0F172A]">
              {t.landing.heroHeadlineStart}{" "}
              <span className="highlight-yellow inline-block">{t.landing.heroHeadlineHighlight}</span>{" "}
              {t.landing.heroHeadlineEnd}
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#475569] leading-[1.6] max-w-2xl mx-auto">
              {t.landing.heroSubline}
            </p>

            {/* Primary & Outline CTAs */}
            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 max-w-md sm:max-w-none mx-auto">
              <button
                type="button"
                onClick={() => loginDemo()}
                aria-label="Try Demo Store without login"
                className="min-h-[48px] px-7 py-3 rounded-xl text-base font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.98] shadow-accent inline-flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer"
              >
                <Store strokeWidth={1.5} className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.common.tryDemoStore}</span>
              </button>

              <Link
                href="/signup"
                aria-label="Register your shop account"
                className="min-h-[48px] px-7 py-3 rounded-xl text-base font-bold text-[#0F172A] bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] hover:bg-[#F8FAFC] active:scale-[0.98] shadow-subtle inline-flex items-center justify-center gap-2 transition-all duration-150"
              >
                <span>{t.common.registerShop}</span>
                <ArrowRight strokeWidth={1.5} className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>

            {/* Honest Fact Trust Line */}
            <p className="mt-5 text-xs sm:text-sm text-[#475569] font-medium">
              {t.landing.heroTrustLine}
            </p>
          </div>

          {/* Browser-Style Real App Frame + Overlapping Phone Mockup */}
          <div className="mt-12 sm:mt-16 relative max-w-5xl mx-auto">
            {/* Desktop Browser Frame */}
            <div className="rounded-[16px] border border-[#E2E8F0] bg-white shadow-card overflow-hidden">
              {/* Browser Top Bar */}
              <div className="h-11 px-4 sm:px-5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-[#E2E8F0]" />
                  <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-[#E2E8F0]" />
                  <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-[#E2E8F0]" />
                  <span className="ml-2 text-xs font-mono text-[#475569] truncate">
                    sellora / dashboard • Ravi Stores
                  </span>
                </div>
                <span className="text-xs font-medium text-[#475569] bg-white border border-[#E2E8F0] px-2.5 py-0.5 rounded-full shrink-0">
                  {t.common.sampleData}
                </span>
              </div>

              {/* Rendered Real App Dashboard UI */}
              <div className="p-4 sm:p-6 lg:p-8 bg-[#F8FAFC]/60 space-y-5">
                {/* 4 KPI Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  <div className="rounded-[16px] border border-[#E2E8F0] bg-white p-4">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
                        {t.dashboard.todaysSales}
                      </span>
                      <TrendingUp strokeWidth={1.5} className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                    </div>
                    <p className="mt-2 text-xl sm:text-2xl font-bold text-[#0F172A] tabular-nums">
                      <CountUp value={48920} formatter={(v) => formatINR(Math.round(v))} />
                    </p>
                    <span className="inline-block mt-1.5 text-xs font-medium px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D]">
                      +14.2% vs yesterday
                    </span>
                  </div>

                  <div className="rounded-[16px] border border-[#E2E8F0] bg-white p-4">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
                        {t.dashboard.billsCreated}
                      </span>
                      <Receipt strokeWidth={1.5} className="w-4 h-4 text-[#475569]" aria-hidden="true" />
                    </div>
                    <p className="mt-2 text-xl sm:text-2xl font-bold text-[#0F172A] tabular-nums">
                      <CountUp value={142} /> bills
                    </p>
                    <span className="block mt-1.5 text-xs text-[#475569] tabular-nums">
                      Avg: {formatINR(344)} / bill
                    </span>
                  </div>

                  <div className="rounded-[16px] border border-[#E2E8F0] bg-white p-4">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
                        {t.dashboard.itemsSold}
                      </span>
                      <Boxes strokeWidth={1.5} className="w-4 h-4 text-[#475569]" aria-hidden="true" />
                    </div>
                    <p className="mt-2 text-xl sm:text-2xl font-bold text-[#0F172A] tabular-nums">
                      <CountUp value={388} /> units
                    </p>
                    <span className="block mt-1.5 text-xs text-[#475569]">
                      Across 6 categories
                    </span>
                  </div>

                  <div className="rounded-[16px] border border-[#E2E8F0] bg-white p-4">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
                        {t.dashboard.stockValue}
                      </span>
                      <Boxes strokeWidth={1.5} className="w-4 h-4 text-[#475569]" aria-hidden="true" />
                    </div>
                    <p className="mt-2 text-xl sm:text-2xl font-bold text-[#0F172A] tabular-nums">
                      <CountUp value={845200} formatter={(v) => formatINR(Math.round(v))} />
                    </p>
                    <span className="block mt-1.5 text-xs text-[#475569]">
                      420 items tracked
                    </span>
                  </div>
                </div>

                {/* Needs Attention Preview Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:pr-12">
                  <div className="lg:col-span-2 rounded-[16px] border border-[#E2E8F0] bg-white p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                        <AlertTriangle strokeWidth={1.5} className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                        <span>{t.dashboard.needsAttention}</span>
                      </h2>
                      <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#FFEDD5] text-[#C2410C]">
                        2 low stock
                      </span>
                    </div>

                    <div className="divide-y divide-[#E2E8F0] text-sm">
                      <div className="py-2.5 flex items-center justify-between gap-2">
                        <div>
                          <p className="font-medium text-[#0F172A]">Aashirvaad Atta 10kg</p>
                          <p className="text-xs text-[#475569] tabular-nums">4 bags left • Lead time 2d</p>
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#FEE2E2] text-[#B91C1C] tabular-nums">
                          Suggest +25
                        </span>
                      </div>
                      <div className="py-2.5 flex items-center justify-between gap-2">
                        <div>
                          <p className="font-medium text-[#0F172A]">Tata Salt 1kg</p>
                          <p className="text-xs text-[#475569] tabular-nums">6 pkts left • Lead time 1d</p>
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#FFEDD5] text-[#C2410C] tabular-nums">
                          Suggest +50
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Mini 7-Day Trend Bar Card */}
                  <div className="rounded-[16px] border border-[#E2E8F0] bg-white p-4 sm:p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
                        {t.dashboard.sales7d}
                      </span>
                      <span className="text-xs text-[#475569]">{t.common.sampleData}</span>
                    </div>
                    <div className="h-24 flex items-end gap-1.5 pt-4" aria-hidden="true">
                      {[42, 58, 51, 74, 63, 86, 95].map((pct, i) => (
                        <div
                          key={i}
                          style={{ height: `${pct}%` }}
                          className={`flex-1 rounded-t-md ${
                            i === 6 ? "bg-[#2563EB]" : "bg-[#2563EB]/20"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-[#475569] mt-2 tabular-nums">
                      Slow stock: ₹19,570 (30d+ idle)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Overlapping Mobile POS Phone Mockup */}
            <div className="mt-6 lg:mt-0 lg:w-64 lg:absolute lg:-right-4 lg:-bottom-6 rounded-[24px] border-2 border-[#0F172A] bg-white p-3.5 shadow-card-hover max-w-xs mx-auto lg:mx-0">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#E2E8F0]">
                <span className="text-xs font-bold text-[#0F172A]">Mobile Billing</span>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                  {t.common.sampleData}
                </span>
              </div>

              <div className="py-2.5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#0F172A] font-medium">Tata Tea Gold 500g</span>
                  <span className="font-semibold text-[#0F172A] tabular-nums">₹320</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#0F172A] font-medium">Sunlite Oil 1L</span>
                  <span className="font-semibold text-[#0F172A] tabular-nums">₹145</span>
                </div>
              </div>

              <div className="pt-2 border-t border-[#E2E8F0] space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#0F172A]">
                  <span>Total (UPI)</span>
                  <span className="tabular-nums">₹465</span>
                </div>
                <div className="w-full py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold flex items-center justify-center gap-1.5">
                  <CheckCircle2 strokeWidth={1.5} className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Bill Saved • Stock Updated</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
  );
}
