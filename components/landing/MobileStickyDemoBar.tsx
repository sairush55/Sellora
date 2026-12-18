"use client";

import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { Store } from "lucide-react";

export function MobileStickyDemoBar() {
  const { loginDemo } = useAuth();
  const { t } = useLanguage();

  return (
    <div
      className="sm:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#ECECE6] bg-[#FAFAF7]/95 backdrop-blur-md px-4 py-2.5 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
      role="region"
      aria-label="Quick demo action"
    >
      <button
        type="button"
        onClick={() => loginDemo()}
        aria-label="Try Demo Store without login"
        className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-[#1A1A1A] bg-[#eab308] hover:bg-[#facc15] shadow-accent active:scale-[0.98] transition-all duration-150 cursor-pointer"
      >
        <Store strokeWidth={1.5} className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{t.common.tryDemoStore}</span>
      </button>
    </div>
  );
}
