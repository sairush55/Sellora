"use client";

import React, { useState, useMemo } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../ui/Card";
import { useShop } from "@/hooks/useShop";
import { useLanguage } from "@/hooks/useLanguage";
import { analyticsService } from "@/services/analyticsService";
import { formatINR } from "@/lib/utils";

export function SalesTrendChart() {
  const { shop } = useShop();
  const { t } = useLanguage();
  const shopId = shop?.id || "shop-1";

  const [activeRange, setActiveRange] = useState<"today" | "7d" | "30d">("7d");

  const dateRange = useMemo(() => {
    switch (activeRange) {
      case "today":
        return analyticsService.resolveDateRange("today");
      case "7d":
        return analyticsService.resolveDateRange("last_7_days");
      case "30d":
        return analyticsService.resolveDateRange("last_30_days");
    }
  }, [activeRange]);

  const timeSeries = useMemo(() => {
    return analyticsService.getTimeSeriesData(shopId, dateRange);
  }, [shopId, dateRange]);

  const maxSales = Math.max(1, ...timeSeries.map((d) => d.revenue));
  const totalPeriodRevenue = timeSeries.reduce((sum, d) => sum + d.revenue, 0);

  return (
    <Card className="flex flex-col justify-between">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 gap-3 border-b border-[#E2E8F0]">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle>
              {activeRange === "7d"
                ? t.dashboard.sales7d
                : activeRange === "today"
                ? t.dashboard.salesToday
                : t.dashboard.sales30d}
            </CardTitle>
          </div>
          <CardDescription className="tabular-nums">
            {t.dashboard.totalInRange}: {formatINR(totalPeriodRevenue)}
          </CardDescription>
        </div>

        {/* Range Selector */}
        <div className="flex items-center rounded-xl border border-[#E2E8F0] p-1 bg-[#F8FAFC] text-xs font-medium text-[#475569]">
          {[
            { id: "7d" as const, label: t.dashboard.range7d },
            { id: "today" as const, label: t.dashboard.rangeToday },
            { id: "30d" as const, label: t.dashboard.range30d },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveRange(tab.id)}
              className={`min-h-[36px] px-3 py-1 rounded-lg transition-all cursor-pointer ${
                activeRange === tab.id
                  ? "bg-[#EFF6FF] text-[#1D4ED8] shadow-subtle font-semibold"
                  : "hover:text-[#0F172A]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent>
        {/* High Density Bar Chart */}
        <div className="h-52 w-full flex items-end gap-1.5 sm:gap-2 pt-4 pb-1">
          {timeSeries.map((point) => {
            const heightPct = Math.max(4, Math.round((point.revenue / maxSales) * 100));

            return (
              <div
                key={point.key}
                className="flex-1 flex flex-col items-center h-full justify-end group relative cursor-pointer"
              >
                {/* Tooltip Hover Pill */}
                <div className="absolute -top-12 z-20 hidden group-hover:flex flex-col items-center bg-[#0F172A] text-white text-[11px] px-2.5 py-1 rounded-lg shadow-card pointer-events-none whitespace-nowrap tabular-nums">
                  <span className="font-semibold">{point.label}</span>
                  <span className="text-[#93C5FD] font-semibold">
                    {formatINR(point.revenue)}
                  </span>
                  <span className="text-[10px] text-[#CBD5E1]">
                    {point.bills} bills • {point.units} units
                  </span>
                </div>

                {/* Actual Sales Bar */}
                <div
                  className={`w-full rounded-t-lg transition-all duration-200 relative ${
                    point.revenue > 0
                      ? "bg-[#2563EB] group-hover:bg-[#1D4ED8]"
                      : "bg-[#E2E8F0] group-hover:bg-[#CBD5E1]"
                  }`}
                  style={{ height: `${heightPct}%` }}
                />

                {/* Time Axis label */}
                <span className="text-[10px] font-medium text-[#475569] mt-2 truncate group-hover:text-[#0F172A] tabular-nums">
                  {point.label}
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
