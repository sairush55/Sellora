"use client";

import React, { useMemo } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../ui/Card";
import { formatINR } from "@/lib/utils";
import { useShop } from "@/hooks/useShop";
import { useLanguage } from "@/hooks/useLanguage";
import { analyticsService } from "@/services/analyticsService";
import { productService } from "@/services/productService";
import { Badge } from "../ui/Badge";
import { EmptyState } from "../ui/EmptyState";
import { Clock } from "lucide-react";

export function SlowMovingList() {
  const { shop } = useShop();
  const { t } = useLanguage();
  const shopId = shop?.id || "shop-1";

  const last30Days = useMemo(() => analyticsService.resolveDateRange("last_30_days"), []);
  const rankings = useMemo(
    () => analyticsService.getProductRankings(shopId, last30Days),
    [shopId, last30Days]
  );
  const products = useMemo(() => productService.getProducts(shopId), [shopId]);

  const slowList = rankings.slowMoving.slice(0, 4);
  const totalLocked = slowList.reduce((acc, p) => {
    const live = products.find((prod) => prod.id === p.productId);
    return acc + (live?.currentStock || 0) * (live?.costPrice || 0);
  }, 0);

  return (
    <Card className="flex flex-col justify-between">
      <CardHeader className="pb-3 border-b border-[#E2E8F0]">
        <div className="flex items-center justify-between gap-2">
          <CardTitle>{t.dashboard.slowMoving}</CardTitle>
          <Badge variant="warning" className="tabular-nums">
            {formatINR(totalLocked)} tied up
          </Badge>
        </div>
        <CardDescription>
          In-stock items with the lowest sales over the past 30 days
        </CardDescription>
      </CardHeader>

      <CardContent className="p-0">
        {slowList.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Clock strokeWidth={1.5} className="w-6 h-6" />}
              title="No slow stock flagged"
              description="Once sales build up across your items, slow movers will show here."
            />
          </div>
        ) : (
          <div className="divide-y divide-[#E2E8F0]">
            {slowList.map((p) => {
              const live = products.find((prod) => prod.id === p.productId);
              const stock = live?.currentStock || 0;
              const cost = live?.costPrice || 0;
              const tied = stock * cost;

              return (
                <div
                  key={p.productId}
                  className="flex items-center justify-between px-5 py-3.5 hover:bg-[#F8FAFC]/80 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-8 w-8 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#475569] shrink-0">
                      <Clock strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F172A] truncate max-w-[180px]">
                        {p.productName}
                      </p>
                      <p className="text-xs text-[#475569] tabular-nums">
                        {stock} left • {p.categoryName}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 tabular-nums">
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {formatINR(tied)}
                    </p>
                    <p className="text-xs text-[#EA580C] font-medium">
                      {p.unitsSold} sold
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
