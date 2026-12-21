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
      <CardHeader className="pb-3 border-b border-[#E2E8F0]">
        <div className="flex items-center justify-between gap-2">
          <CardTitle>{t.dashboard.fastMoving}</CardTitle>
          <span className="text-xs font-medium text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-0.5 rounded-full">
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
          <div className="divide-y divide-[#E2E8F0]">
            {topList.map((p, idx) => (
              <div
                key={p.productId}
                className="flex items-center justify-between px-5 py-3.5 hover:bg-[#F8FAFC]/80 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xs font-semibold text-[#475569] w-5 text-center tabular-nums">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F172A] truncate max-w-[190px]">
                      {p.productName}
                    </p>
                    <p className="text-xs text-[#475569] truncate tabular-nums">
                      {p.categoryName} • Margin {p.marginPct}%
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0 tabular-nums">
                  <p className="text-sm font-semibold text-[#0F172A]">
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
