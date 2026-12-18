"use client";

import React from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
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
    <MotionConfig reducedMotion="user">
      <section className="relative w-full pt-12 sm:pt-16 lg:pt-24 pb-16 sm:pb-24 bg-[#FAFAF7] overflow-hidden">
        {/* Subtle Yellow Glow & Faint 24px Dot Grid */}
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-[34rem] sm:w-[48rem] h-[24rem] glow-accent blur-[130px] opacity-60" />
          <div className="absolute inset-0 bg-dot-pattern-light opacity-70" />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Centered Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="max-w-3xl mx-auto text-center"
          >
            <h1 className="text-[36px] sm:text-5xl lg:text-[60px] font-bold text-[#1A1A1A] tracking-[-0.02em] leading-[1.08]">
              {t.landing.heroHeadlineStart}{" "}
              <span className="highlight-yellow inline-block">{t.landing.heroHeadlineHighlight}</span>{" "}
              {t.landing.heroHeadlineEnd}
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#5F6368] leading-[1.6] max-w-2xl mx-auto">
              {t.landing.heroSubline}
            </p>

            {/* Primary & Outline CTAs */}
            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 max-w-md sm:max-w-none mx-auto">
              <button
                type="button"
                onClick={() => loginDemo()}
                aria-label="Try Demo Store without login"
                className="min-h-[48px] px-7 py-3 rounded-xl text-base font-semibold text-[#1A1A1A] bg-[#eab308] hover:bg-[#facc15] active:scale-[0.98] shadow-accent inline-flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer"
              >
                <Store strokeWidth={1.5} className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.common.tryDemoStore}</span>
              </button>

              <Link
                href="/signup"
                aria-label="Register your shop account"
                className="min-h-[48px] px-7 py-3 rounded-xl text-base font-semibold text-[#1A1A1A] bg-white border border-[#ECECE6] hover:border-zinc-300 hover:bg-zinc-50 active:scale-[0.98] shadow-subtle inline-flex items-center justify-center gap-2 transition-all duration-150"
              >
                <span>{t.common.registerShop}</span>
                <ArrowRight strokeWidth={1.5} className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>

          {/* Browser-Style Real App Frame + Overlapping Phone Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: 0.08 }}
            className="mt-12 sm:mt-16 relative max-w-5xl mx-auto"
          >
            {/* Desktop Browser Frame */}
            <div className="rounded-[16px] border border-[#ECECE6] bg-white shadow-card overflow-hidden">
              {/* Browser Top Bar */}
              <div className="h-11 px-4 sm:px-5 bg-[#FAFAF7] border-b border-[#ECECE6] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-[#ECECE6]" />
                  <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-[#ECECE6]" />
                  <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-[#ECECE6]" />
                  <span className="ml-2 text-xs font-mono text-[#5F6368] truncate">
                    sellora / dashboard • Ravi Stores
                  </span>
                </div>
                <span className="text-xs font-medium text-[#5F6368] bg-white border border-[#ECECE6] px-2.5 py-0.5 rounded-full shrink-0">
                  {t.common.sampleData}
                </span>
              </div>

              {/* Rendered Real App Dashboard UI */}
              <div className="p-4 sm:p-6 lg:p-8 bg-[#FAFAF7]/60 space-y-5">
                {/* 4 KPI Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  <div className="rounded-[16px] border border-[#ECECE6] bg-white p-4">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#5F6368]">
                        {t.dashboard.todaysSales}
                      </span>
                      <TrendingUp strokeWidth={1.5} className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                    </div>
                    <p className="mt-2 text-xl sm:text-2xl font-bold text-[#1A1A1A] tabular-nums">
                      <CountUp value={48920} formatter={(v) => formatINR(Math.round(v))} />
                    </p>
                    <span className="inline-block mt-1.5 text-xs font-medium px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D]">
                      +14.2% vs yesterday
                    </span>
                  </div>

                  <div className="rounded-[16px] border border-[#ECECE6] bg-white p-4">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#5F6368]">
                        {t.dashboard.billsCreated}
                      </span>
                      <Receipt strokeWidth={1.5} className="w-4 h-4 text-[#5F6368]" aria-hidden="true" />
                    </div>
                    <p className="mt-2 text-xl sm:text-2xl font-bold text-[#1A1A1A] tabular-nums">
                      <CountUp value={142} /> bills
                    </p>
                    <span className="block mt-1.5 text-xs text-[#5F6368] tabular-nums">
                      Avg: {formatINR(344)} / bill
                    </span>
                  </div>

                  <div className="rounded-[16px] border border-[#ECECE6] bg-white p-4">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#5F6368]">
                        {t.dashboard.itemsSold}
                      </span>
                      <Boxes strokeWidth={1.5} className="w-4 h-4 text-[#5F6368]" aria-hidden="true" />
                    </div>
                    <p className="mt-2 text-xl sm:text-2xl font-bold text-[#1A1A1A] tabular-nums">
                      <CountUp value={388} /> units
                    </p>
                    <span className="block mt-1.5 text-xs text-[#5F6368]">
                      Across 6 categories
                    </span>
                  </div>

                  <div className="rounded-[16px] border border-[#ECECE6] bg-white p-4">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#5F6368]">
                        {t.dashboard.stockValue}
                      </span>
                      <Boxes strokeWidth={1.5} className="w-4 h-4 text-[#5F6368]" aria-hidden="true" />
                    </div>
                    <p className="mt-2 text-xl sm:text-2xl font-bold text-[#1A1A1A] tabular-nums">
                      <CountUp value={845200} formatter={(v) => formatINR(Math.round(v))} />
                    </p>
                    <span className="block mt-1.5 text-xs text-[#5F6368]">
                      420 items tracked
                    </span>
                  </div>
                </div>

                {/* Needs Attention Preview Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:pr-12">
                  <div className="lg:col-span-2 rounded-[16px] border border-[#ECECE6] bg-white p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h2 className="text-sm font-bold text-[#1A1A1A] flex items-center gap-2">
                        <AlertTriangle strokeWidth={1.5} className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                        <span>{t.dashboard.needsAttention}</span>
                      </h2>
                      <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#FFEDD5] text-[#C2410C]">
                        2 low stock
                      </span>
                    </div>

                    <div className="divide-y divide-[#ECECE6] text-sm">
                      <div className="py-2.5 flex items-center justify-between gap-2">
                        <div>
                          <p className="font-medium text-[#1A1A1A]">Aashirvaad Atta 10kg</p>
                          <p className="text-xs text-[#5F6368] tabular-nums">4 bags left • Lead time 2d</p>
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#FEE2E2] text-[#B91C1C] tabular-nums">
                          Suggest +25
                        </span>
                      </div>
                      <div className="py-2.5 flex items-center justify-between gap-2">
                        <div>
                          <p className="font-medium text-[#1A1A1A]">Tata Salt 1kg</p>
                          <p className="text-xs text-[#5F6368] tabular-nums">6 pkts left • Lead time 1d</p>
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#FFEDD5] text-[#C2410C] tabular-nums">
                          Suggest +50
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Mini 7-Day Trend Bar Card */}
                  <div className="rounded-[16px] border border-[#ECECE6] bg-white p-4 sm:p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#5F6368]">
                        {t.dashboard.sales7d}
                      </span>
                      <span className="text-xs text-[#5F6368]">{t.common.sampleData}</span>
                    </div>
                    <div className="h-24 flex items-end gap-1.5 pt-4" aria-hidden="true">
                      {[42, 58, 51, 74, 63, 86, 95].map((pct, i) => (
                        <div
                          key={i}
                          style={{ height: `${pct}%` }}
                          className={`flex-1 rounded-t-md ${
                            i === 6 ? "bg-[#eab308]" : "bg-[#1A1A1A]/15"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-[#5F6368] mt-2 tabular-nums">
                      Slow stock: ₹19,570 (30d+ idle)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Overlapping Mobile POS Phone Mockup */}
            <div className="mt-6 lg:mt-0 lg:w-64 lg:absolute lg:-right-4 lg:-bottom-6 rounded-[24px] border-2 border-[#1A1A1A] bg-white p-3.5 shadow-card-hover max-w-xs mx-auto lg:mx-0">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#ECECE6]">
                <span className="text-xs font-bold text-[#1A1A1A]">Mobile Billing</span>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#FEF9C3] text-[#713F12]">
                  {t.common.sampleData}
                </span>
              </div>

              <div className="py-2.5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#1A1A1A] font-medium">Tata Tea Gold 500g</span>
                  <span className="font-semibold text-[#1A1A1A] tabular-nums">₹320</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#1A1A1A] font-medium">Sunlite Oil 1L</span>
                  <span className="font-semibold text-[#1A1A1A] tabular-nums">₹145</span>
                </div>
              </div>

              <div className="pt-2 border-t border-[#ECECE6] space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#1A1A1A]">
                  <span>Total (UPI)</span>
                  <span className="tabular-nums">₹465</span>
                </div>
                <div className="w-full py-2 rounded-xl bg-[#eab308] text-[#1A1A1A] text-xs font-semibold flex items-center justify-center gap-1.5">
                  <CheckCircle2 strokeWidth={1.5} className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Bill Saved • Stock Updated</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
