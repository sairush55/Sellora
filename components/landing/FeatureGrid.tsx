"use client";

import React from "react";
import { motion, MotionConfig } from "framer-motion";
import { useLanguage } from "@/hooks/useLanguage";
import {
  ReceiptText,
  Boxes,
  RotateCw,
  CalendarCheck,
  BarChart3,
  FileText,
} from "lucide-react";

export function FeatureGrid() {
  const { t } = useLanguage();
  return (
    <MotionConfig reducedMotion="user">
      <section id="features" className="section-py bg-[#FAFAF7] border-t border-[#ECECE6]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#5F6368] block mb-2">
              {t.landing.featuresEyebrow}
            </span>
            <h2 className="text-[32px] sm:text-[40px] font-bold text-[#1A1A1A] tracking-[-0.02em] leading-[1.15]">
              {t.landing.featuresTitle}
            </h2>
          </div>

          {/* Bento Grid: 1 large (Billing), 2 medium (Stock, Reorder), 3 small */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {/* Large Card: Counter Billing */}
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.24 }}
              className="surface-card surface-card-hover p-6 sm:p-8 md:col-span-2 lg:col-span-2 lg:row-span-2 flex flex-col justify-between gap-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-5">
                  <div className="w-11 h-11 rounded-2xl bg-[#eab308] text-[#1A1A1A] flex items-center justify-center">
                    <ReceiptText strokeWidth={1.5} className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#5F6368]">
                    {t.landing.featBillingTag}
                  </span>
                </div>

                <h3 className="text-2xl font-bold text-[#1A1A1A] mb-2">
                  {t.landing.featBillingTitle}
                </h3>
                <p className="text-base text-[#5F6368] leading-[1.6] max-w-md">
                  {t.landing.featBillingDesc}
                </p>
              </div>

              {/* Clean Mini POS Visual */}
              <div className="rounded-2xl border border-[#ECECE6] bg-[#FAFAF7] p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-medium text-[#5F6368]">
                  <span>Sample Bill Summary</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#FEF9C3] text-[#713F12] font-semibold">
                    Optional GST
                  </span>
                </div>
                <div className="space-y-1.5 text-sm text-[#1A1A1A] bg-white rounded-xl border border-[#ECECE6] p-3">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-semibold tabular-nums">₹1,500</span>
                  </div>
                  <div className="flex justify-between text-[#5F6368]">
                    <span>CGST 2.5% + SGST 2.5%</span>
                    <span className="tabular-nums">+₹75</span>
                  </div>
                  <div className="pt-1.5 border-t border-[#ECECE6] flex justify-between font-bold">
                    <span>Grand Total</span>
                    <span className="tabular-nums">₹1,575</span>
                  </div>
                </div>
              </div>
            </motion.article>

            {/* Medium Card 1: Automatic Stock */}
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.24, delay: 0.05 }}
              className="surface-card surface-card-hover p-6 sm:p-7 md:col-span-1 lg:col-span-2 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center">
                    <Boxes strokeWidth={1.5} className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#5F6368]">
                    {t.landing.featStockTag}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-[#1A1A1A] mb-1.5">
                  {t.landing.featStockTitle}
                </h3>
                <p className="text-base text-[#5F6368] leading-[1.6]">
                  {t.landing.featStockDesc}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#15803D]">
                  OK: 344 items
                </span>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#FFEDD5] text-[#C2410C]">
                  Low: 46
                </span>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#FEE2E2] text-[#B91C1C]">
                  Out: 17
                </span>
              </div>
            </motion.article>

            {/* Medium Card 2: Smart Reorder Suggestions */}
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.24, delay: 0.1 }}
              className="surface-card surface-card-hover p-6 sm:p-7 md:col-span-1 lg:col-span-2 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#FFEDD5] text-[#C2410C] flex items-center justify-center">
                    <RotateCw strokeWidth={1.5} className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#5F6368]">
                    {t.landing.featReorderTag}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-[#1A1A1A] mb-1.5">
                  {t.landing.featReorderTitle}
                </h3>
                <p className="text-base text-[#5F6368] leading-[1.6]">
                  {t.landing.featReorderDesc}
                </p>
              </div>

              <div className="rounded-xl border border-[#ECECE6] bg-[#FAFAF7] px-3.5 py-2.5 flex items-center justify-between text-xs">
                <span className="font-medium text-[#1A1A1A]">Aashirvaad Atta 10kg (4 left)</span>
                <span className="font-semibold text-[#C2410C] tabular-nums">Order +25</span>
              </div>
            </motion.article>

            {/* Small Card 1: Busy Hour Entry */}
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.24 }}
              className="surface-card surface-card-hover p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#FEF9C3] text-[#713F12] flex items-center justify-center mb-4">
                  <CalendarCheck strokeWidth={1.5} className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-[#1A1A1A] mb-1.5">
                  {t.landing.featDailyTitle}
                </h3>
                <p className="text-base text-[#5F6368] leading-[1.6]">
                  {t.landing.featDailyDesc}
                </p>
              </div>
              <span className="text-xs font-medium text-[#5F6368]">Day-end mode</span>
            </motion.article>

            {/* Small Card 2: Sales & Profit Reports */}
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.24, delay: 0.05 }}
              className="surface-card surface-card-hover p-6 lg:col-span-2 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#FAFAF7] border border-[#ECECE6] text-[#1A1A1A] flex items-center justify-center mb-4">
                  <BarChart3 strokeWidth={1.5} className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-[#1A1A1A] mb-1.5">
                  {t.landing.featReportsTitle}
                </h3>
                <p className="text-base text-[#5F6368] leading-[1.6]">
                  {t.landing.featReportsDesc}
                </p>
              </div>
              <div className="flex items-end gap-1.5 h-8" aria-hidden="true">
                {[35, 55, 45, 70, 62, 85, 100].map((h, idx) => (
                  <div
                    key={idx}
                    style={{ height: `${h}%` }}
                    className={`flex-1 rounded-sm ${idx === 6 ? "bg-[#eab308]" : "bg-[#ECECE6]"}`}
                  />
                ))}
              </div>
            </motion.article>

            {/* Small Card 3: Supplier PDF Import */}
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.24, delay: 0.1 }}
              className="surface-card surface-card-hover p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#FAFAF7] border border-[#ECECE6] text-[#1A1A1A] flex items-center justify-center mb-4">
                  <FileText strokeWidth={1.5} className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-[#1A1A1A] mb-1.5">
                  {t.landing.featPdfTitle}
                </h3>
                <p className="text-base text-[#5F6368] leading-[1.6]">
                  {t.landing.featPdfDesc}
                </p>
              </div>
              <span className="text-xs font-medium text-[#5F6368]">Digital PDF &amp; text</span>
            </motion.article>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
