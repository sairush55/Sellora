"use client";

import React from "react";
import Link from "next/link";
import { formatINR } from "@/lib/utils";
import {
  TrendingUp,
  Store,
  Lightbulb,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export function ExecutivePreview() {
  const { loginDemo } = useAuth();

  return (
    <section id="intelligence" className="relative w-full py-16 sm:py-24 bg-white border-t border-zinc-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-brand-700/20 bg-brand-50 mb-3">
            <span aria-hidden="true" className="w-2 h-2 rounded-full bg-brand-600" />
            <span className="font-mono text-xs uppercase tracking-[0.15em] text-brand-900 font-semibold">
              App Preview
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl text-charcoal-950 font-normal tracking-tight">
            Clear numbers at a glance.
          </h2>
          <p className="mt-3 text-base text-zinc-700 max-w-xl mx-auto leading-relaxed">
            See today&apos;s sales, bill counts, stock value, and items to reorder on one clean screen.
          </p>
        </div>

        {/* Sample Dashboard Preview Card */}
        <div className="rounded-3xl border border-zinc-200 bg-white shadow-xl overflow-hidden mb-16 sm:mb-24">
          {/* Mock Browser Header Bar */}
          <div className="min-h-[44px] py-2.5 bg-zinc-100 border-b border-zinc-200 px-4 sm:px-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-zinc-400" />
              <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-zinc-400" />
              <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-zinc-400" />
              <span className="ml-1 font-mono text-xs text-zinc-700 font-medium truncate">
                sellora.app/dashboard • Ravi Stores
              </span>
              <span className="text-[11px] font-mono font-medium text-zinc-700 bg-white border border-zinc-300 px-2 py-0.5 rounded-full">
                Sample data
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="w-2 h-2 rounded-full bg-brand-600" />
              <span className="font-mono text-xs text-brand-900 font-bold tracking-wider uppercase">
                Live Store View
              </span>
            </div>
          </div>

          {/* Dashboard Content Preview */}
          <div className="p-4 sm:p-6 md:p-8 space-y-6 bg-zinc-50/70">
            {/* KPI Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-zinc-700 uppercase tracking-wider">
                    Today&apos;s Sales
                  </span>
                  <span className="text-[11px] font-mono text-zinc-700 bg-zinc-100 px-2 py-0.5 rounded">
                    Sample data
                  </span>
                </div>
                <p className="text-2xl font-bold font-mono text-charcoal-950 mt-1.5">
                  {formatINR(48920)}
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-900 bg-brand-100 px-2 py-0.5 rounded-md mt-2">
                  <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" /> +14.2% vs yesterday
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-zinc-700 uppercase tracking-wider">
                    Bills Created
                  </span>
                  <span className="text-[11px] font-mono text-zinc-700 bg-zinc-100 px-2 py-0.5 rounded">
                    Sample data
                  </span>
                </div>
                <p className="text-2xl font-bold font-mono text-charcoal-950 mt-1.5">
                  142 bills
                </p>
                <span className="text-xs text-zinc-700 mt-2 block font-mono">
                  Avg Ticket: {formatINR(344)}
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-zinc-700 uppercase tracking-wider">
                    Items Sold
                  </span>
                  <span className="text-[11px] font-mono text-zinc-700 bg-zinc-100 px-2 py-0.5 rounded">
                    Sample data
                  </span>
                </div>
                <p className="text-2xl font-bold font-mono text-charcoal-950 mt-1.5">
                  388 units
                </p>
                <span className="text-xs text-zinc-700 mt-2 block font-mono">
                  Across 6 categories
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-zinc-700 uppercase tracking-wider">
                    Inventory Value
                  </span>
                  <span className="text-[11px] font-mono text-zinc-700 bg-zinc-100 px-2 py-0.5 rounded">
                    Sample data
                  </span>
                </div>
                <p className="text-2xl font-bold font-mono text-charcoal-950 mt-1.5">
                  {formatINR(845200)}
                </p>
                <span className="text-xs text-zinc-700 mt-2 block font-mono">
                  420 active SKUs
                </span>
              </div>
            </div>

            {/* Split Row: Reorders & Slow Stock */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2 p-5 rounded-2xl bg-white border border-zinc-200 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h4 className="text-base font-bold text-zinc-900">
                      Smart Reorder Suggestions
                    </h4>
                    <p className="text-sm text-zinc-700 mt-0.5">
                      Based on recent sales speed and supplier delivery days
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-zinc-700 bg-zinc-100 px-2 py-0.5 rounded">
                      Sample data
                    </span>
                    <span className="font-mono text-xs font-semibold text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                      2 Urgent
                    </span>
                  </div>
                </div>

                <div className="divide-y divide-zinc-200 text-sm">
                  <div className="py-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-zinc-900">
                        Aashirvaad Atta 10kg
                      </p>
                      <p className="text-xs text-zinc-700 font-mono">
                        Stock: 4 bags • Safety: 15
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold text-brand-900 bg-brand-100 px-3 py-1 rounded-md border border-brand-300">
                      Reorder: +25 bags
                    </span>
                  </div>

                  <div className="py-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-zinc-900">Tata Salt 1kg</p>
                      <p className="text-xs text-zinc-700 font-mono">
                        Stock: 6 pkts • Safety: 24
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold text-brand-900 bg-brand-100 px-3 py-1 rounded-md border border-brand-300">
                      Reorder: +50 pkts
                    </span>
                  </div>
                </div>
              </div>

              {/* Slow-Moving Stock Card */}
              <div className="p-5 sm:p-6 rounded-2xl bg-charcoal-950 text-white flex flex-col justify-between shadow-2xs">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 font-mono text-xs text-brand-300 font-semibold">
                      <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>SLOW-MOVING STOCK TIP</span>
                    </div>
                    <span className="font-mono text-[11px] text-zinc-200 bg-white/15 px-2 py-0.5 rounded shrink-0">
                      Sample data
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-white mb-2">
                    Money Stuck in Unsold Items
                  </h4>
                  <p className="text-base text-zinc-200 leading-relaxed font-normal">
                    ₹19,570 is tied up in 4 items with zero sales over 30 days.
                    Review or discount them to free up cash.
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-zinc-800 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-zinc-300">Tip: Clear slow stock</span>
                  <button
                    type="button"
                    onClick={() => loginDemo()}
                    aria-label="Open slow stock tip in demo store"
                    className="min-h-[44px] px-2 text-sm font-semibold text-brand-300 hover:text-brand-200 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Open in Demo</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Footer Bar */}
          <div className="p-4 sm:px-6 bg-white border-t border-zinc-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm sm:text-base text-zinc-700 font-medium text-center sm:text-left">
              <ShieldCheck className="w-5 h-5 text-brand-700 shrink-0" aria-hidden="true" />
              <span>Try all billing, stock, and report screens with sample shop data.</span>
            </div>
            <button
              type="button"
              onClick={() => loginDemo()}
              aria-label="Open Demo Store without login"
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-charcoal-950 hover:bg-charcoal-800 transition-colors cursor-pointer shadow-xs shrink-0"
            >
              <span>Open Demo Store</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 2. Signature Final CTA Block */}
        <div className="relative rounded-3xl bg-gradient-to-br from-charcoal-950 via-charcoal-900 to-charcoal-950 text-white p-6 sm:p-12 lg:p-16 overflow-hidden shadow-2xl">
          <div aria-hidden="true" className="absolute inset-0 bg-dot-pattern-dark pointer-events-none opacity-60" />
          <div aria-hidden="true" className="absolute top-0 right-0 w-80 h-80 glow-accent blur-[120px] opacity-40 pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-brand-400/30 bg-brand-500/10">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-brand-400" />
              <span className="font-mono text-xs uppercase tracking-[0.15em] text-brand-300 font-semibold">
                Start Today
              </span>
            </div>

            <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal text-white tracking-tight leading-[1.14]">
              Ready to keep billing and stock simple?
            </h3>

            <p className="text-base text-zinc-200 max-w-lg mx-auto font-normal leading-relaxed">
              Create your own shop account with an empty catalog, or try the demo store first.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => loginDemo()}
                aria-label="Try Demo Store without login"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-base font-extrabold text-charcoal-950 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:brightness-105 hover:shadow-lg active:scale-[0.98] transition-all cursor-pointer"
              >
                <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Try Demo Store</span>
              </button>

              <Link
                href="/signup"
                aria-label="Register your shop account"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-base font-semibold text-white border border-white/30 hover:bg-white/10 transition-all"
              >
                <span>Register Your Shop</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
