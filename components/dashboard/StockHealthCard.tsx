"use client";

import React, { useMemo } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { useShop } from "@/hooks/useShop";
import { useLanguage } from "@/hooks/useLanguage";
import { stockIntelligenceService } from "@/services/stockIntelligenceService";
import { CheckCircle2, AlertTriangle, AlertOctagon, PackageCheck } from "lucide-react";
import Link from "next/link";

export function StockHealthCard() {
  const { shop } = useShop();
  const { t } = useLanguage();
  const shopId = shop?.id || "shop-1";

  const recommendations = useMemo(() => {
    return stockIntelligenceService.getRecommendations(shopId);
  }, [shopId]);

  const totalSkus = recommendations.length;
  const healthyCount = recommendations.filter((r) => r.stockStatus === "HEALTHY").length;
  const lowStockCount = recommendations.filter(
    (r) => r.stockStatus === "LOW" || r.stockStatus === "CRITICAL"
  ).length;
  const outOfStockCount = recommendations.filter((r) => r.stockStatus === "OUT_OF_STOCK").length;
  const overstockedCount = recommendations.filter((r) => r.stockStatus === "OVERSTOCK").length;

  const total = totalSkus > 0 ? totalSkus : 1;
  const healthyPct = Math.round((healthyCount / total) * 100);
  const lowStockPct = Math.round((lowStockCount / total) * 100);
  const outOfStockPct = Math.round((outOfStockCount / total) * 100);
  const overstockedPct = Math.max(0, 100 - healthyPct - lowStockPct - outOfStockPct);

  return (
    <Card className="flex flex-col justify-between">
      <CardHeader className="pb-3 border-b border-[#ECECE6]">
        <div className="flex items-center justify-between gap-2">
          <CardTitle>{t.dashboard.stockHealth}</CardTitle>
          <Badge variant="healthy" className="tabular-nums">
            {totalSkus === 0 ? "0 items" : `${healthyPct}% ${t.common.ok}`}
          </Badge>
        </div>
        <CardDescription>
          Live balance across {totalSkus} catalog items
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4 pt-4">
        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="h-2.5 w-full rounded-full bg-[#FAFAF7] flex overflow-hidden border border-[#ECECE6]">
            {totalSkus > 0 && (
              <>
                <div
                  style={{ width: `${healthyPct}%` }}
                  className="h-full bg-[#16A34A] transition-all"
                  title={`OK: ${healthyCount} (${healthyPct}%)`}
                />
                <div
                  style={{ width: `${lowStockPct}%` }}
                  className="h-full bg-[#EA580C] transition-all"
                  title={`Low: ${lowStockCount} (${lowStockPct}%)`}
                />
                <div
                  style={{ width: `${outOfStockPct}%` }}
                  className="h-full bg-[#DC2626] transition-all"
                  title={`Out: ${outOfStockCount} (${outOfStockPct}%)`}
                />
                <div
                  style={{ width: `${overstockedPct}%` }}
                  className="h-full bg-[#eab308] transition-all"
                  title={`Over: ${overstockedCount} (${overstockedPct}%)`}
                />
              </>
            )}
          </div>
        </div>

        {/* 4 Status Quadrants */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-xl border border-[#DCFCE7] bg-[#DCFCE7]/40 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 strokeWidth={1.5} className="w-4 h-4 text-[#16A34A] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-[#1A1A1A]">{t.dashboard.inStock}</p>
                <p className="text-[11px] text-[#5F6368]">Healthy</p>
              </div>
            </div>
            <span className="text-sm font-bold text-[#15803D] tabular-nums">
              {healthyCount}
            </span>
          </div>

          <Link
            href="/inventory/stock-alerts"
            className="p-3 rounded-xl border border-[#FFEDD5] bg-[#FFEDD5]/50 hover:bg-[#FFEDD5] transition-colors flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle strokeWidth={1.5} className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-[#1A1A1A]">{t.dashboard.lowStock}</p>
                <p className="text-[11px] text-[#5F6368]">Reorder soon</p>
              </div>
            </div>
            <span className="text-sm font-bold text-[#C2410C] tabular-nums">
              {lowStockCount}
            </span>
          </Link>

          <Link
            href="/inventory/reorders"
            className="p-3 rounded-xl border border-[#FEE2E2] bg-[#FEE2E2]/50 hover:bg-[#FEE2E2] transition-colors flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <AlertOctagon strokeWidth={1.5} className="w-4 h-4 text-[#DC2626] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-[#1A1A1A]">{t.dashboard.outLabel}</p>
                <p className="text-[11px] text-[#5F6368]">0 units left</p>
              </div>
            </div>
            <span className="text-sm font-bold text-[#DC2626] tabular-nums">
              {outOfStockCount}
            </span>
          </Link>

          <div className="p-3 rounded-xl border border-[#FEF9C3] bg-[#FEF9C3]/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PackageCheck strokeWidth={1.5} className="w-4 h-4 text-[#713F12] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-[#1A1A1A]">{t.dashboard.surplus}</p>
                <p className="text-[11px] text-[#5F6368]">Overstocked</p>
              </div>
            </div>
            <span className="text-sm font-bold text-[#713F12] tabular-nums">
              {overstockedCount}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
