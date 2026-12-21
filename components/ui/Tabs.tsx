"use client";

import React, { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TabOption<T extends string = string> {
  value: T;
  label: string;
  count?: number;
  icon?: ReactNode;
}

export interface TabsProps<T extends string = string> {
  items: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function Tabs<T extends string = string>({
  items,
  value,
  onChange,
  className,
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1 max-w-full overflow-x-auto no-scrollbar",
        className
      )}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={cn(
              "min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm whitespace-nowrap inline-flex items-center gap-1.5 transition-all duration-150 cursor-pointer shrink-0",
              active
                ? "bg-white text-[#0F172A] font-bold shadow-subtle border border-[#E2E8F0]"
                : "text-[#475569] hover:text-[#0F172A] font-medium border border-transparent"
            )}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span
                className={cn(
                  "text-[11px] font-mono px-1.5 py-0.5 rounded-full tabular-nums",
                  active ? "bg-[#EFF6FF] text-[#1D4ED8]" : "bg-[#E2E8F0] text-[#475569]"
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
