"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { EmptyState } from "../ui/EmptyState";
import { useShop } from "@/hooks/useShop";
import { useLanguage } from "@/hooks/useLanguage";
import { analyticsService } from "@/services/analyticsService";
import { Lightbulb, AlertTriangle, ArrowUpRight, TrendingUp, CheckCircle2 } from "lucide-react";

export function BusinessInsightCard() {
  const { shop } = useShop();
  const { t } = useLanguage();
  const shopId = shop?.id || "shop-1";

  const range = useMemo(() => analyticsService.resolveDateRange("this_week"), []);
  const kpis = useMemo(
    () => analyticsService.calculateSalesKPIs(shopId, range.startTime, range.endTime),
    [shopId, range]
  );
  const comparison = useMemo(
    () => analyticsService.calculatePeriodComparison(shopId, range),
    [shopId, range]
  );
  const rankings = useMemo(
    () => analyticsService.getProductRankings(shopId, range),
    [shopId, range]
  );
  const categories = useMemo(
    () => analyticsService.getCategoryBreakdown(shopId, range.startTime, range.endTime),
    [shopId, range]
  );
  const hourly = useMemo(
    () => analyticsService.getHourlyDistribution(shopId, range.startTime, range.endTime),
    [shopId, range]
  );

  const insights = useMemo(
    () => analyticsService.generateBusinessInsights(shopId, kpis, comparison, rankings, categories, hourly),
    [shopId, kpis, comparison, rankings, categories, hourly]
  );

  return (
    <Card>
      <CardHeader className="pb-3 border-b border-[#E2E8F0]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#1D4ED8]">
              <Lightbulb strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
            </div>
            <CardTitle>{t.dashboard.shopNotes}</CardTitle>
          </div>
          <Badge variant="yellow" className="tabular-nums">
            {insights.length} {insights.length === 1 ? "note" : "notes"}
          </Badge>
        </div>
        <CardDescription>
          Quick observations based on this week&apos;s billing and stock numbers
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3 pt-4">
        {insights.length === 0 ? (
          <EmptyState
            icon={<Lightbulb strokeWidth={1.5} className="w-6 h-6" />}
            title="No notes yet"
            description="Weekly sales and stock notes appear here after a few bills are created."
          />
        ) : (
          insights.slice(0, 3).map((insight) => (
            <div
              key={insight.id}
              className="p-4 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]/50 hover:bg-white transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="mt-0.5">
                  {insight.severity === "warning" ? (
                    <AlertTriangle strokeWidth={1.5} className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
                  ) : insight.severity === "positive" ? (
                    <TrendingUp strokeWidth={1.5} className="w-4 h-4 text-[#16A34A] shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 strokeWidth={1.5} className="w-4 h-4 text-[#0F172A] shrink-0" aria-hidden="true" />
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#0F172A]">{insight.title}</h3>
                    {insight.metric && (
                      <span className="text-xs font-medium text-[#475569] bg-white border border-[#E2E8F0] px-2 py-0.5 rounded-full tabular-nums">
                        {insight.metric}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#475569] leading-snug">{insight.message}</p>
                </div>
              </div>

              <div className="shrink-0 sm:self-center">
                <Link
                  href="/analytics"
                  className="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-xl text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF] transition-colors"
                >
                  <span>View Analytics</span>
                  <ArrowUpRight strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
