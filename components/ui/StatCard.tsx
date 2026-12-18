"use client";

import React, { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export interface StatCardProps {
  title: string;
  value: ReactNode;
  subtitle?: string;
  change?: number;
  changeLabel?: string;
  icon?: ReactNode;
  variant?: "default" | "brand" | "warning" | "critical";
  className?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  change,
  changeLabel = "vs yesterday",
  icon,
  className,
}: StatCardProps) {
  const isPositive = change !== undefined && change > 0;
  const isNegative = change !== undefined && change < 0;
  const isNeutral = change !== undefined && change === 0;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[16px] border border-[#ECECE6] bg-white p-4 sm:p-5 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:shadow-card-hover flex flex-col justify-between",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#5F6368] uppercase tracking-wider">
          {title}
        </span>
        {icon && (
          <div
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FAFAF7] text-[#1A1A1A] border border-[#ECECE6] shrink-0"
          >
            {icon}
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <div className="text-2xl sm:text-[28px] leading-tight font-bold tracking-tight text-[#1A1A1A] tabular-nums truncate">
          {value}
        </div>
      </div>

      <div className="mt-2.5 flex items-center gap-2 text-xs flex-wrap">
        {change !== undefined && (
          <span
            className={cn(
              "inline-flex items-center gap-1 font-medium px-2 py-0.5 rounded-full text-xs tabular-nums shrink-0",
              isPositive && "bg-[#DCFCE7] text-[#15803D]",
              isNegative && "bg-[#FEE2E2] text-[#B91C1C]",
              isNeutral && "bg-[#FAFAF7] text-[#5F6368] border border-[#ECECE6]"
            )}
          >
            {isPositive && <TrendingUp strokeWidth={1.5} className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />}
            {isNegative && <TrendingDown strokeWidth={1.5} className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />}
            {isNeutral && <Minus strokeWidth={1.5} className="w-3.5 h-3.5 text-[#5F6368]" aria-hidden="true" />}
            {change > 0 ? `+${change}%` : `${change}%`}
          </span>
        )}

        <span className="text-[#5F6368] font-normal text-xs line-clamp-1">
          {subtitle || changeLabel}
        </span>
      </div>
    </div>
  );
}
