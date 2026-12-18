"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import {
  ChevronDown,
  ShieldCheck,
  Sparkles,
  User,
  Store,
  ArrowRight,
} from "lucide-react";

export function FaqSection() {
  const { loginDemo } = useAuth();
  const { t } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    { id: "free", question: t.landing.faqs.freeQ, answer: t.landing.faqs.freeA },
    { id: "data-safe", question: t.landing.faqs.dataQ, answer: t.landing.faqs.dataA },
    { id: "offline", question: t.landing.faqs.offlineQ, answer: t.landing.faqs.offlineA },
    { id: "excel", question: t.landing.faqs.excelQ, answer: t.landing.faqs.excelA },
    { id: "mobile", question: t.landing.faqs.mobileQ, answer: t.landing.faqs.mobileA },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <section className="section-py bg-white border-t border-[#ECECE6]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-24">
          {/* 3 Honest Trust Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.22 }}
              className="surface-card surface-card-hover p-6 sm:p-7"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#FEF9C3] border border-[#FEF08A] text-[#1A1A1A] flex items-center justify-center mb-4">
                <Sparkles strokeWidth={1.5} className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">
                {t.landing.trustFreeTitle}
              </h2>
              <p className="text-base text-[#5F6368] leading-[1.6]">
                {t.landing.trustFreeDesc}
              </p>
            </motion.article>

            <motion.article
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.22, delay: 0.05 }}
              className="surface-card surface-card-hover p-6 sm:p-7"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mb-4">
                <ShieldCheck strokeWidth={1.5} className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">
                {t.landing.trustPrivacyTitle}
              </h2>
              <p className="text-base text-[#5F6368] leading-[1.6]">
                {t.landing.trustPrivacyDesc}
              </p>
            </motion.article>

            <motion.article
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.22, delay: 0.1 }}
              className="surface-card surface-card-hover p-6 sm:p-7"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#FAFAF7] border border-[#ECECE6] text-[#1A1A1A] flex items-center justify-center mb-4">
                <User strokeWidth={1.5} className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">
                {t.landing.trustAboutTitle}
              </h2>
              <p className="text-base text-[#5F6368] leading-[1.6]">
                {t.landing.trustAboutDesc}
              </p>
            </motion.article>
          </div>

          {/* Interactive FAQ Accordion */}
          <div id="faq" className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#5F6368] block mb-2">
                {t.landing.navFaq}
              </span>
              <h2 className="text-[32px] sm:text-[38px] font-bold text-[#1A1A1A] tracking-[-0.02em] leading-[1.15]">
                {t.landing.faqTitle}
              </h2>
              <p className="mt-3 text-base text-[#5F6368] leading-[1.6]">
                {t.landing.faqSub}
              </p>
            </div>

            <div className="lg:col-span-8 space-y-3">
              {faqs.map((item, idx) => {
                const isOpen = openIndex === idx;
                const buttonId = `faq-trigger-${item.id}`;
                const panelId = `faq-panel-${item.id}`;
                return (
                  <div
                    key={item.id}
                    className="rounded-[16px] border border-[#ECECE6] bg-[#FAFAF7]/50 overflow-hidden transition-colors"
                  >
                    <h3 className="m-0">
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenIndex(isOpen ? null : idx)}
                        className="w-full min-h-[56px] px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left text-base sm:text-lg font-semibold text-[#1A1A1A] hover:bg-white transition-colors cursor-pointer"
                      >
                        <span>{item.question}</span>
                        <ChevronDown
                          strokeWidth={1.5}
                          className={`w-5 h-5 text-[#5F6368] shrink-0 transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-[#1A1A1A]" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>
                    {isOpen && (
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        className="px-5 sm:px-6 pb-5 pt-1 text-base text-[#5F6368] leading-[1.6] bg-white border-t border-[#ECECE6]"
                      >
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Final Call To Action */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.24 }}
            className="rounded-[16px] border border-[#ECECE6] bg-[#FAFAF7] p-8 sm:p-12 text-center shadow-card"
          >
            <h2 className="text-[30px] sm:text-[38px] font-bold text-[#1A1A1A] tracking-[-0.02em] leading-[1.15] max-w-2xl mx-auto">
              {t.landing.ctaTitle}
            </h2>
            <p className="mt-3 text-base sm:text-lg text-[#5F6368] max-w-xl mx-auto leading-[1.6]">
              {t.landing.ctaSub}
            </p>
            <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 max-w-md sm:max-w-none mx-auto">
              <button
                type="button"
                onClick={() => loginDemo()}
                className="min-h-[48px] px-7 py-3 rounded-xl text-base font-semibold text-[#1A1A1A] bg-[#eab308] hover:bg-[#facc15] active:scale-[0.98] shadow-accent inline-flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer"
              >
                <Store strokeWidth={1.5} className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.common.tryDemoStore}</span>
              </button>
              <Link
                href="/signup"
                className="min-h-[48px] px-7 py-3 rounded-xl text-base font-semibold text-[#1A1A1A] bg-white border border-[#ECECE6] hover:border-zinc-300 hover:bg-zinc-50 active:scale-[0.98] shadow-subtle inline-flex items-center justify-center gap-2 transition-all duration-150"
              >
                <span>{t.common.registerShop}</span>
                <ArrowRight strokeWidth={1.5} className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
