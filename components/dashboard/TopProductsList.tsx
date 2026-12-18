"use client";

import React, { useMemo } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../ui/Card";
import { formatINR } from "@/lib/utils";
import { useShop } from "@/hooks/useShop";
import { useLanguage } from "@/hooks/useLanguage";
import { analyticsService } from "@/services/analyticsService";
import { EmptyState } from "../ui/EmptyState";
import { TrendingUp } from "lucide-react";

export function TopProductsList() {
  const { shop } = useShop();
  const { t } = useLanguage();
  const shopId = shop?.id || "shop-1";

  const last30Days = useMemo(() => analyticsService.resolveDateRange("last_30_days"), []);
  const rankings = useMemo(
    () => analyticsService.getProductRankings(shopId, last30Days),
    [shopId, last30Days]
  );

  const topList = rankings.topSelling.slice(0, 5);

  return (
    <Card className="flex flex-col justify-between">
      <CardHeader className="pb-3 border-b border-[#ECECE6]">
        <div className="flex items-center justify-between gap-2">
          <CardTitle>{t.dashboard.fastMoving}</CardTitle>
          <span className="text-xs font-medium text-[#5F6368] bg-[#FAFAF7] border border-[#ECECE6] px-2.5 py-0.5 rounded-full">
            Last 30 days
          </span>
        </div>
        <CardDescription>
          Products bringing in the most units sold and sales value
        </CardDescription>
      </CardHeader>

      <CardContent className="p-0">
        {topList.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<TrendingUp strokeWidth={1.5} className="w-6 h-6" />}
              title="No sales data yet"
              description="Complete bills in POS to see your top selling items here."
            />
          </div>
        ) : (
          <div className="divide-y divide-[#ECECE6]">
            {topList.map((p, idx) => (
              <div
                key={p.productId}
                className="flex items-center justify-between px-5 py-3.5 hover:bg-[#FAFAF7]/80 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xs font-semibold text-[#5F6368] w-5 text-center tabular-nums">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1A1A1A] truncate max-w-[190px]">
                      {p.productName}
                    </p>
                    <p className="text-xs text-[#5F6368] truncate tabular-nums">
                      {p.categoryName} • Margin {p.marginPct}%
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0 tabular-nums">
                  <p className="text-sm font-semibold text-[#1A1A1A]">
                    {formatINR(p.revenue)}
                  </p>
                  <p className="text-xs text-[#16A34A] font-medium">
                    {p.unitsSold} sold • {p.velocityPerDay}/day
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
