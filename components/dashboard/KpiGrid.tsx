"use client";

import React, { useMemo } from "react";
import { StatCard } from "../ui/StatCard";
import { CountUp } from "../ui/CountUp";
import { formatINR, formatNumberIN } from "@/lib/utils";
import { useShop } from "@/hooks/useShop";
import { useLanguage } from "@/hooks/useLanguage";
import { analyticsService } from "@/services/analyticsService";
import { productService } from "@/services/productService";
import { IndianRupee, Receipt, ShoppingCart, Boxes } from "lucide-react";

export function KpiGrid() {
  const { shop } = useShop();
  const { t } = useLanguage();
  const shopId = shop?.id || "shop-1";

  const todayRange = useMemo(() => analyticsService.resolveDateRange("today"), []);
  const kpis = useMemo(
    () => analyticsService.calculateSalesKPIs(shopId, todayRange.startTime, todayRange.endTime),
    [shopId, todayRange]
  );
  const comparison = useMemo(
    () => analyticsService.calculatePeriodComparison(shopId, todayRange),
    [shopId, todayRange]
  );

  const products = useMemo(() => productService.getProducts(shopId), [shopId]);
  const inventoryValue = useMemo(() => {
    return products.reduce((sum, p) => sum + p.currentStock * p.costPrice, 0);
  }, [products]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title={t.dashboard.todaysSales}
        value={<CountUp value={kpis.totalRevenue} formatter={(v) => formatINR(Math.round(v))} />}
        change={comparison.hasPreviousData ? comparison.revenue.percentChange : undefined}
        changeLabel="vs yesterday"
        subtitle={t.dashboard.moneyCollected}
        icon={<IndianRupee strokeWidth={1.5} className="w-4 h-4 text-[#16A34A]" />}
      />

      <StatCard
        title={t.dashboard.billsCreated}
        value={
          <CountUp
            value={kpis.totalBills}
            formatter={(v) => `${Math.round(v)} ${Math.round(v) === 1 ? "bill" : "bills"}`}
          />
        }
        change={comparison.hasPreviousData ? comparison.bills.percentChange : undefined}
        changeLabel="vs yesterday"
        subtitle={`Avg ${formatINR(kpis.avgBillValue)} per bill`}
        icon={<Receipt strokeWidth={1.5} className="w-4 h-4 text-[#1A1A1A]" />}
      />

      <StatCard
        title={t.dashboard.itemsSold}
        value={<CountUp value={kpis.itemsSold} formatter={(v) => `${formatNumberIN(Math.round(v))} units`} />}
        change={comparison.hasPreviousData ? comparison.units.percentChange : undefined}
        changeLabel="vs yesterday"
        subtitle={`${kpis.productsSoldCount} unique items`}
        icon={<ShoppingCart strokeWidth={1.5} className="w-4 h-4 text-[#EA580C]" />}
      />

      <StatCard
        title={t.dashboard.stockValue}
        value={<CountUp value={inventoryValue} formatter={(v) => formatINR(Math.round(v))} />}
        subtitle={`${products.length} catalog items`}
        icon={<Boxes strokeWidth={1.5} className="w-4 h-4 text-[#1A1A1A]" />}
      />
    </div>
  );
}
