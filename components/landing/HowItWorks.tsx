"use client";

import React from "react";
import { motion, MotionConfig } from "framer-motion";
import { PackagePlus, ReceiptText, RotateCw } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

export function HowItWorks() {
  const { t } = useLanguage();

  const steps = [
    {
      number: "01",
      title: t.landing.step1Title,
      description: t.landing.step1Desc,
      icon: PackagePlus,
    },
    {
      number: "02",
      title: t.landing.step2Title,
      description: t.landing.step2Desc,
      icon: ReceiptText,
    },
    {
      number: "03",
      title: t.landing.step3Title,
      description: t.landing.step3Desc,
      icon: RotateCw,
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <section id="how-it-works" className="section-py bg-white border-t border-[#E2E8F0]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-label-caps text-[#475569] block mb-2">
              {t.landing.howEyebrow}
            </span>
            <h2 className="text-section-title text-[#0F172A]">
              {t.landing.howTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.article
                  key={step.number}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.24, delay: index * 0.06 }}
                  className="surface-card surface-card-hover p-6 sm:p-8 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center">
                        <Icon strokeWidth={1.5} className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-widest text-[#475569] tabular-nums">
                        {step.number}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-[#0F172A] mb-2">
                      {step.title}
                    </h3>
                    <p className="text-base text-[#475569] leading-[1.6]">
                      {step.description}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
