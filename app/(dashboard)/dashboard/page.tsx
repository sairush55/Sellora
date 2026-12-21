"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useShop } from "@/hooks/useShop";
import { useDataRefresh } from "@/hooks/useDataRefresh";
import { useLanguage } from "@/hooks/useLanguage";
import { KpiGrid } from "@/components/dashboard/KpiGrid";
import { SalesTrendChart } from "@/components/dashboard/SalesTrendChart";
import { StockHealthCard } from "@/components/dashboard/StockHealthCard";
import { RecommendedOrdersTable } from "@/components/dashboard/RecommendedOrdersTable";
import { TopProductsList } from "@/components/dashboard/TopProductsList";
import { SlowMovingList } from "@/components/dashboard/SlowMovingList";
import { BusinessInsightCard } from "@/components/dashboard/BusinessInsightCard";
import { DashboardSkeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { analyticsService } from "@/services/analyticsService";
import { productService } from "@/services/productService";
import {
  ReceiptText,
  RotateCw,
  Calendar,
  ArrowRight,
  Store,
} from "lucide-react";

import { RecentBillsCard } from "@/components/dashboard/RecentBillsCard";

export default function DashboardPage() {
  const { shop } = useShop();
  const { refreshTick } = useDataRefresh();
  const { t, lang } = useLanguage();
  const shopId = shop?.id || "shop-1";
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const localeMap = { en: "en-IN", hi: "hi-IN", te: "te-IN" } as const;
  const formattedDate = new Intl.DateTimeFormat(localeMap[lang], {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const todayRange = useMemo(() => analyticsService.resolveDateRange("today"), []);
  const kpis = useMemo(
    () => (mounted ? analyticsService.calculateSalesKPIs(shopId, todayRange.startTime, todayRange.endTime) : null),
    [shopId, todayRange, mounted]
  );
  const products = useMemo(
    () => (mounted ? productService.getProducts(shopId) : []),
    [shopId, mounted]
  );
  const isNewMerchant = mounted && products.length === 0 && (kpis?.totalRevenue ?? 0) === 0;

  return (
    <div key={refreshTick} className="space-y-6 sm:space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-[-0.02em]">
            {shop?.name ? shop.name : t.dashboard.yourShop}
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-1 text-sm text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar strokeWidth={1.5} className="w-4 h-4 text-[#475569]" aria-hidden="true" />
              {formattedDate}
            </span>
            {shop?.ownerName && (
              <>
                <span aria-hidden="true" className="text-[#E2E8F0]">•</span>
                <span>
                  {t.dashboard.welcomePrefix}{" "}
                  <strong className="font-semibold text-[#0F172A]">{shop.ownerName}</strong>
                </span>
              </>
            )}
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link href="/sales/pos">
            <Button variant="primary" size="md">
              <ReceiptText strokeWidth={1.5} className="w-4 h-4" />
              <span>{t.common.newBill}</span>
            </Button>
          </Link>
          <Link href="/inventory">
            <Button variant="outline" size="md">
              <RotateCw strokeWidth={1.5} className="w-4 h-4" />
              <span>{t.dashboard.stockListBtn}</span>
            </Button>
          </Link>
        </div>
      </div>

      {!mounted ? (
        <DashboardSkeleton />
      ) : (
        <>
          {/* New Merchant Empty Onboarding Checklist */}
          {isNewMerchant && (
            <div className="surface-card p-6 sm:p-7 bg-gradient-to-br from-[#EFF6FF]/60 via-white to-white">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                  <Store strokeWidth={1.5} className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#0F172A]">
                    {t.dashboard.newShopTitle}
                  </h2>
                  <p className="mt-1 text-sm text-[#475569]">
                    {t.dashboard.newShopDesc}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Link
                  href="/inventory/products"
                  className="group flex items-start gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 hover:border-[#2563EB] hover:-translate-y-0.5 transition-all"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] font-bold text-sm tabular-nums">
                    1
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {t.dashboard.step1Title}
                    </p>
                    <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
                      {t.dashboard.step1Desc}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                      {t.dashboard.step1Link} <ArrowRight strokeWidth={1.5} className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>

                <Link
                  href="/sales/pos"
                  className="group flex items-start gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 hover:border-[#2563EB] hover:-translate-y-0.5 transition-all"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#15803D] font-bold text-sm tabular-nums">
                    2
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {t.dashboard.step2Title}
                    </p>
                    <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
                      {t.dashboard.step2Desc}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                      {t.dashboard.step2Link} <ArrowRight strokeWidth={1.5} className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>

                <Link
                  href="/analytics"
                  className="group flex items-start gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 hover:border-[#2563EB] hover:-translate-y-0.5 transition-all"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] font-bold text-sm tabular-nums">
                    3
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {t.dashboard.step3Title}
                    </p>
                    <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
                      {t.dashboard.step3Desc}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                      {t.dashboard.step3Link} <ArrowRight strokeWidth={1.5} className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          )}

          {/* 4 KPI Cards */}
          <KpiGrid />

          {/* Main Focus: Needs Attention */}
          <div className="w-full">
            <RecommendedOrdersTable />
          </div>

          {/* 7-Day Sales Chart & Stock Health */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2">
              <SalesTrendChart />
            </div>
            <div className="lg:col-span-1">
              <StockHealthCard />
            </div>
          </div>

          {/* Secondary Details: Fast Moving vs Slow Moving */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <TopProductsList />
            <SlowMovingList />
          </div>

          {/* Recent Counter Bills */}
          <div className="w-full">
            <RecentBillsCard />
          </div>

          {/* Weekly Shop Notes */}
          <div className="w-full">
            <BusinessInsightCard />
          </div>
        </>
      )}
    </div>
  );
}
