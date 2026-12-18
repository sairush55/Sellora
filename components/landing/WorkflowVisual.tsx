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
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border border-zinc-300 bg-white text-zinc-800 hover:border-brand-700 hover:text-brand-900 transition-colors shadow-2xs cursor-pointer"
            >
              {isAutoPlaying ? (
                <>
                  <Pause className="w-4 h-4 text-brand-700" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 text-brand-700" aria-hidden="true" />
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
              className="h-full bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 rounded-full"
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
                    ? "bg-amber-600 border-white shadow-sm ring-2 ring-amber-400/50"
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
                      ? "bg-white border-amber-500 shadow-lg ring-2 ring-amber-400/30"
                      : "bg-white border-zinc-200 shadow-2xs hover:border-amber-400 hover:shadow-md"
                  }`}
                >
                  {isActive && isAutoPlaying && !shouldReduceMotion && (
                    <div className="absolute top-0 left-0 right-0 h-1 bg-zinc-100 rounded-t-2xl overflow-hidden" aria-hidden="true">
                      <motion.div
                        key={`progress-${idx}`}
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 3.8, ease: "linear" }}
                        className="h-full bg-amber-500"
                      />
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={`font-mono text-xs font-black ${
                          isActive ? "text-amber-900" : "text-zinc-600"
                        }`}
                      >
                        {item.step}
                      </span>

                      <div
                        className={`h-9 w-9 rounded-xl flex items-center justify-center ${
                          isActive
                            ? "bg-gradient-to-br from-amber-400 to-yellow-500 text-charcoal-950 shadow-sm"
                            : "bg-zinc-100 border border-zinc-200 text-zinc-700"
                        }`}
                      >
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </div>
                    </div>

                    <div className="mb-2">
                      <span
                        className={`font-mono font-black text-xs tracking-wider uppercase block ${
                          isActive ? "text-amber-900" : "text-charcoal-950"
                        }`}
                      >
                        {item.title}
                      </span>
                      <p className="text-base font-bold text-zinc-900 mt-0.5">{item.subtitle}</p>
                    </div>

                    <p className="text-base text-zinc-700 leading-relaxed font-normal">
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-zinc-600 uppercase tracking-wider">
                      Result
                    </span>
                    <span
                      className={`font-mono font-bold px-2.5 py-0.5 rounded-md border ${
                        isActive
                          ? "text-amber-900 bg-amber-50 border-amber-300"
                          : "text-zinc-700 bg-zinc-50 border-zinc-200"
                      }`}
                    >
                      {item.stat}
                    </span>
                  </div>
                </button>

                {/* Mobile Inline Expanded Details (Shown right under the active step on < lg) */}
                {isActive && (
                  <div className="lg:hidden mt-2.5 p-4 rounded-2xl bg-zinc-50 border border-amber-300 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-100 border border-amber-300 text-amber-950 font-mono text-xs font-bold uppercase">
                        <SimIcon className="w-3.5 h-3.5 text-amber-900" aria-hidden="true" />
                        <span>{item.simulation.badge}</span>
                      </div>
                      <span className="text-xs font-mono text-zinc-700 bg-white border border-zinc-200 px-2 py-0.5 rounded">
                        Sample data
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-zinc-950">
                      {item.simulation.headline}
                    </h3>

                    <p className="text-base text-zinc-700 leading-relaxed">
                      {item.simulation.detail}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {item.simulation.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-zinc-200 text-zinc-800 text-xs font-medium"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-brand-700 shrink-0" aria-hidden="true" />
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
              className="p-6 rounded-2xl bg-white border border-amber-300/90 shadow-md relative overflow-hidden"
            >
              <div className="relative z-10 flex flex-row items-center justify-between gap-6">
                <div className="space-y-2.5 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-950 font-mono text-xs font-bold uppercase tracking-wider">
                      <CurrentSimIcon className="w-3.5 h-3.5 text-amber-900" aria-hidden="true" />
                      <span>{currentStep.simulation.badge}</span>
                    </div>

                    <span className="text-xs text-zinc-700 font-mono">
                      Step {currentStep.step} of 05 • {currentStep.title}
                    </span>
                    <span className="text-xs font-mono text-zinc-700 bg-zinc-100 border border-zinc-200 px-2 py-0.5 rounded">
                      Sample data
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-zinc-950">
                    {currentStep.simulation.headline}
                  </h3>

                  <p className="text-base text-zinc-700 leading-relaxed font-normal">
                    {currentStep.simulation.detail}
                  </p>

                  <div className="pt-1 flex flex-wrap items-center gap-2">
                    {currentStep.simulation.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-zinc-50 border border-zinc-200 text-zinc-800 text-xs font-medium"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-brand-700 shrink-0" aria-hidden="true" />
                        <span>{tag}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right Output & Step Navigation */}
                <div className="flex flex-col items-end justify-between gap-4 shrink-0">
                  <div className="text-right">
                    <span className="font-mono text-xs uppercase tracking-wider text-zinc-600 block">
                      {currentStep.outputLabel}
                    </span>
                    <span className="font-mono text-lg font-black text-amber-900 block mt-0.5">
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
                      className="min-h-[44px] px-4 py-2 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-800 text-sm font-semibold cursor-pointer transition-colors"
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
                      className="min-h-[44px] px-4 py-2 rounded-xl border border-amber-500 bg-amber-400 hover:bg-amber-500 text-charcoal-950 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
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
