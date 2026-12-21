"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import {
  Receipt,
  Boxes,
  TrendingUp,
  AlertTriangle,
  RefreshCcw,
  ArrowRight,
  CheckCircle2,
  Play,
  Pause,
  Send,
  Barcode,
  Layers,
} from "lucide-react";

interface StepData {
  step: string;
  title: string;
  subtitle: string;
  desc: string;
  icon: React.ElementType;
  stat: string;
  outputLabel: string;
  metric: string;
  simulation: {
    badge: string;
    headline: string;
    detail: string;
    tags: string[];
    actionLabel: string;
    icon: React.ElementType;
  };
}

const steps: StepData[] = [
  {
    step: "01",
    title: "BILL",
    subtitle: "Customer Billing",
    desc: "Search items by name or SKU and create the bill.",
    icon: Receipt,
    stat: "Quick billing",
    outputLabel: "PAYMENT",
    metric: "Cash, UPI, or Card",
    simulation: {
      badge: "SAMPLE BILL",
      headline: "Item added: Fortune Sunlite Oil 1L",
      detail: "Unit price ₹145.00 added to the bill with optional GST calculation.",
      tags: ["Name & SKU Search", "Cash / UPI / Card", "Print or Download Bill"],
      actionLabel: "Open Demo Billing",
      icon: Barcode,
    },
  },
  {
    step: "02",
    title: "STOCK",
    subtitle: "Stock Updates",
    desc: "Every sold item reduces your shop stock automatically.",
    icon: Boxes,
    stat: "Auto deduction",
    outputLabel: "STOCK LOG",
    metric: "Updated on sale",
    simulation: {
      badge: "STOCK UPDATE",
      headline: "Stock updated: 48 → 47 units",
      detail: "Sold quantity is deducted automatically and saved in your stock movement log.",
      tags: ["Stock History Log", "Live Stock Count", "Low Stock Check"],
      actionLabel: "Check Stock History",
      icon: Layers,
    },
  },
  {
    step: "03",
    title: "SALES SPEED",
    subtitle: "How fast items sell",
    desc: "See your fast-selling items, gross profit, and busy hours.",
    icon: TrendingUp,
    stat: "Daily sales rate",
    outputLabel: "AVG SALES",
    metric: "14.2 units / day",
    simulation: {
      badge: "SALES SPEED",
      headline: "Selling speed: 14.2 units/day (Busy: 5-8 PM)",
      detail: "Calculated from your recent sales history. At this pace, current stock may last about 3 days.",
      tags: ["~3 Days Stock Left", "Gross Margin: 18.5%", "Fast-Moving Item"],
      actionLabel: "View Sales Report",
      icon: TrendingUp,
    },
  },
  {
    step: "04",
    title: "ALERT",
    subtitle: "Low stock alerts",
    desc: "Warns you before fast items finish and spots slow items.",
    icon: AlertTriangle,
    stat: "Early warning",
    outputLabel: "ALERT AT",
    metric: "12 units left",
    simulation: {
      badge: "LOW STOCK ALERT",
      headline: "Low stock warning: 11 units left",
      detail: "Alert triggers based on your supplier delivery time and minimum stock level.",
      tags: ["Lead Time: 2 Days", "Low Stock Warning", "Supplier: ABC Wholesalers"],
      actionLabel: "Review Stock Alerts",
      icon: AlertTriangle,
    },
  },
  {
    step: "05",
    title: "REORDER",
    subtitle: "Smart reorder suggestions",
    desc: "Suggests order quantities from past sales and delivery days.",
    icon: RefreshCcw,
    stat: "Reorder list",
    outputLabel: "SUGGESTION",
    metric: "Order 30 units",
    simulation: {
      badge: "REORDER SUGGESTION",
      headline: "Suggested order: 30 units (est. ₹3,450.00)",
      detail: "Suggested quantity covers supplier delivery days and safety stock. Export your list as CSV anytime.",
      tags: ["Suggested: 30 Units", "CSV Export", "Uses Lead Time"],
      actionLabel: "Open Reorder List",
      icon: Send,
    },
  },
];

export function WorkflowVisual() {
  const shouldReduceMotion = useReducedMotion();
  const [activeStep, setActiveStep] = useState(0);
  // Auto-play is optional and starts paused so reading stays calm on mobile
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const autoPlayTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isAutoPlaying || shouldReduceMotion) {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
      return;
    }

    autoPlayTimerRef.current = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 3800);

    return () => {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
    };
  }, [isAutoPlaying, shouldReduceMotion]);

  const currentStep = steps[activeStep];
  const CurrentSimIcon = currentStep.simulation.icon;

  return (
    <MotionConfig reducedMotion="user">
      <div className="w-full">
        {/* Interactive Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsAutoPlaying((prev) => !prev)}
              aria-pressed={isAutoPlaying}
              aria-label={isAutoPlaying ? "Pause step walkthrough" : "Auto-play step walkthrough"}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#2563EB] hover:text-[#1D4ED8] transition-colors shadow-2xs cursor-pointer"
            >
              {isAutoPlaying ? (
                <>
                  <Pause className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                  <span>Auto-play steps</span>
                </>
              )}
            </button>

            <span className="text-sm font-mono text-zinc-700">
              Step {currentStep.step} of 05: <strong className="text-zinc-950">{currentStep.title}</strong>
            </span>
          </div>

          <span className="text-sm text-zinc-700 font-medium">
            Tap any step to inspect
          </span>
        </div>

        {/* Desktop Connecting Pipeline Track */}
        <div className="relative mb-4 hidden lg:block px-6" aria-hidden="true">
          <div className="h-1.5 w-full bg-zinc-200 rounded-full overflow-hidden relative">
            <motion.div
              className="h-full bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#1D4ED8] rounded-full"
              initial={{ width: "20%" }}
              animate={{
                width: `${((activeStep + 1) / steps.length) * 100}%`,
              }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          <div className="absolute top-1/2 -translate-y-1/2 left-6 right-6 flex justify-between pointer-events-none">
            {steps.map((s, idx) => (
              <div
                key={s.step}
                className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-300 ${
                  idx <= activeStep
                    ? "bg-[#2563EB] border-white shadow-sm ring-2 ring-[#93C5FD]/60"
                    : "bg-zinc-300 border-white"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Vertical on Mobile, 5-Column Grid on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {steps.map((item, idx) => {
            const Icon = item.icon;
            const SimIcon = item.simulation.icon;
            const isActive = idx === activeStep;

            return (
              <div key={item.title} className="flex flex-col">
                <button
                  type="button"
                  onClick={() => {
                    setActiveStep(idx);
                    setIsAutoPlaying(false);
                  }}
                  aria-pressed={isActive}
                  aria-label={`Step ${item.step}: ${item.subtitle}`}
                  className={`relative w-full min-h-[44px] flex flex-col justify-between p-5 rounded-2xl border text-left cursor-pointer transition-all duration-200 ${
                    isActive
                      ? "bg-white border-[#2563EB] shadow-lg ring-2 ring-[#2563EB]/20"
                      : "bg-white border-[#E2E8F0] shadow-2xs hover:border-[#3B82F6] hover:shadow-md"
                  }`}
                >
                  {isActive && isAutoPlaying && !shouldReduceMotion && (
                    <div className="absolute top-0 left-0 right-0 h-1 bg-zinc-100 rounded-t-2xl overflow-hidden" aria-hidden="true">
                      <motion.div
                        key={`progress-${idx}`}
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 3.8, ease: "linear" }}
                        className="h-full bg-[#2563EB]"
                      />
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={`font-mono text-xs font-black ${
                          isActive ? "text-[#1D4ED8]" : "text-[#475569]"
                        }`}
                      >
                        {item.step}
                      </span>

                      <div
                        className={`h-9 w-9 rounded-xl flex items-center justify-center ${
                          isActive
                            ? "bg-[#2563EB] text-white shadow-sm"
                            : "bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569]"
                        }`}
                      >
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </div>
                    </div>

                    <div className="mb-2">
                      <span
                        className={`font-mono font-black text-xs tracking-wider uppercase block ${
                          isActive ? "text-[#1D4ED8]" : "text-[#0F172A]"
                        }`}
                      >
                        {item.title}
                      </span>
                      <p className="text-base font-bold text-[#0F172A] mt-0.5">{item.subtitle}</p>
                    </div>

                    <p className="text-base text-[#475569] leading-relaxed font-normal">
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[#475569] uppercase tracking-wider">
                      Result
                    </span>
                    <span
                      className={`font-mono font-bold px-2.5 py-0.5 rounded-md border ${
                        isActive
                          ? "text-[#1D4ED8] bg-[#EFF6FF] border-[#BFDBFE]"
                          : "text-[#475569] bg-[#F8FAFC] border-[#E2E8F0]"
                      }`}
                    >
                      {item.stat}
                    </span>
                  </div>
                </button>

                {/* Mobile Inline Expanded Details (Shown right under the active step on < lg) */}
                {isActive && (
                  <div className="lg:hidden mt-2.5 p-4 rounded-2xl bg-[#F8FAFC] border border-[#BFDBFE] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] font-mono text-xs font-bold uppercase">
                        <SimIcon className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                        <span>{item.simulation.badge}</span>
                      </div>
                      <span className="text-xs font-mono text-[#475569] bg-white border border-[#E2E8F0] px-2 py-0.5 rounded">
                        Sample data
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-[#0F172A]">
                      {item.simulation.headline}
                    </h3>

                    <p className="text-base text-[#475569] leading-relaxed">
                      {item.simulation.detail}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {item.simulation.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-[#E2E8F0] text-[#0F172A] text-xs font-medium"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0" aria-hidden="true" />
                          <span>{tag}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Desktop Simulation Detail Pane */}
        <div className="hidden lg:block mt-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="p-6 rounded-2xl bg-white border border-[#BFDBFE] shadow-md relative overflow-hidden"
            >
              <div className="relative z-10 flex flex-row items-center justify-between gap-6">
                <div className="space-y-2.5 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] font-mono text-xs font-bold uppercase tracking-wider">
                      <CurrentSimIcon className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                      <span>{currentStep.simulation.badge}</span>
                    </div>

                    <span className="text-xs text-[#475569] font-mono">
                      Step {currentStep.step} of 05 • {currentStep.title}
                    </span>
                    <span className="text-xs font-mono text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] px-2 py-0.5 rounded">
                      Sample data
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-[#0F172A]">
                    {currentStep.simulation.headline}
                  </h3>

                  <p className="text-base text-[#475569] leading-relaxed font-normal">
                    {currentStep.simulation.detail}
                  </p>

                  <div className="pt-1 flex flex-wrap items-center gap-2">
                    {currentStep.simulation.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] text-xs font-medium"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0" aria-hidden="true" />
                        <span>{tag}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right Output & Step Navigation */}
                <div className="flex flex-col items-end justify-between gap-4 shrink-0">
                  <div className="text-right">
                    <span className="font-mono text-xs uppercase tracking-wider text-[#475569] block">
                      {currentStep.outputLabel}
                    </span>
                    <span className="font-mono text-lg font-black text-[#1D4ED8] block mt-0.5">
                      {currentStep.metric}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveStep((prev) => (prev - 1 + steps.length) % steps.length);
                        setIsAutoPlaying(false);
                      }}
                      aria-label="Previous workflow step"
                      className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-sm font-semibold cursor-pointer transition-colors"
                    >
                      ← Prev
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveStep((prev) => (prev + 1) % steps.length);
                        setIsAutoPlaying(false);
                      }}
                      aria-label="Next workflow step"
                      className="min-h-[44px] px-4 py-2 rounded-xl border border-[#2563EB] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                    >
                      <span>Next</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
