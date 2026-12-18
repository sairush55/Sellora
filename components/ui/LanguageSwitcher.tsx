"use client";

import React from "react";
import { Languages } from "lucide-react";
import { LANGUAGES, LanguageCode } from "@/lib/i18n/translations";
import { useLanguage } from "@/hooks/useLanguage";

export function LanguageSwitcher({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  const { lang, setLanguage } = useLanguage();

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-xl border border-[#ECECE6] bg-white px-2.5 min-h-[44px] ${className}`}
    >
      <Languages strokeWidth={1.5} className="w-4 h-4 text-[#5F6368] shrink-0" aria-hidden="true" />
      <label className="sr-only" htmlFor={compact ? "sellora-lang-compact" : "sellora-lang"}>
        Select app language
      </label>
      <select
        id={compact ? "sellora-lang-compact" : "sellora-lang"}
        value={lang}
        onChange={(e) => setLanguage(e.target.value as LanguageCode)}
        aria-label="Language selector"
        className="bg-transparent text-xs sm:text-sm font-medium text-[#1A1A1A] focus:outline-none cursor-pointer pr-1 py-2"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {compact ? l.nativeLabel : `${l.nativeLabel} (${l.label})`}
          </option>
        ))}
      </select>
    </div>
  );
}
