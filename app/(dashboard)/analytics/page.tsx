"use client";

import React, { useState, useMemo } from "react";
import { useShop } from "@/hooks/useShop";
import { useDataRefresh } from "@/hooks/useDataRefresh";
import {
  DateFilterPreset,
  DateRange,
  SalesKPIs,
  PeriodComparison,
  TimeSeriesPoint,
  CategorySalesStat,
  HourlySalesStat,
  ProductClassifications,
  InventoryAnalyticsData,
  BusinessInsight,
  ReportDefinition,
} from "@/types/analytics";
import { analyticsService } from "@/services/analyticsService";
import { reportExportService } from "@/services/reportExportService";
import { DateFilter } from "@/components/analytics/DateFilter";
import { AnalyticsKpiCards } from "@/components/analytics/AnalyticsKpiCards";
import { TimeSeriesChart } from "@/components/analytics/TimeSeriesChart";
import { HourlyDistributionChart } from "@/components/analytics/HourlyDistributionChart";
import { CategorySalesChart } from "@/components/analytics/CategorySalesChart";
import { ProductPerformanceTable } from "@/components/analytics/ProductPerformanceTable";
import { InventoryAnalyticsCard } from "@/components/analytics/InventoryAnalyticsCard";
import { BusinessInsightsSection } from "@/components/analytics/BusinessInsightsSection";
import { ReportModal } from "@/components/analytics/ReportModal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import {
  BarChart3,
  FileSpreadsheet,
  Printer,
  Package,
  Clock,
} from "lucide-react";

type AnalysisView = "overview" | "products" | "operations";

export default function AnalyticsPage() {
  const { shop } = useShop();
  const shopId = shop?.id || "shop-1";
  const { refreshTick } = useDataRefresh();

  // Active Date Range state
  const [dateRange, setDateRange] = useState<DateRange>(() =>
    analyticsService.resolveDateRange("this_week")
  );

  const [activeView, setActiveView] = useState<AnalysisView>("overview");
  const [activeReport, setActiveReport] = useState<ReportDefinition | null>(null);
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Compute all analytics from actual raw database records
  const kpis: SalesKPIs = useMemo(
    () => analyticsService.calculateSalesKPIs(shopId, dateRange.startTime, dateRange.endTime),
    [shopId, dateRange, refreshTick]
  );

  const comparison: PeriodComparison = useMemo(
    () => analyticsService.calculatePeriodComparison(shopId, dateRange),
    [shopId, dateRange, refreshTick]
  );

  const timeSeries: TimeSeriesPoint[] = useMemo(
    () => analyticsService.getTimeSeriesData(shopId, dateRange),
    [shopId, dateRange, refreshTick]
  );

  const hourly: HourlySalesStat[] = useMemo(
    () => analyticsService.getHourlyDistribution(shopId, dateRange.startTime, dateRange.endTime),
    [shopId, dateRange, refreshTick]
  );

  const categories: CategorySalesStat[] = useMemo(
    () => analyticsService.getCategoryBreakdown(shopId, dateRange.startTime, dateRange.endTime),
    [shopId, dateRange, refreshTick]
  );

  const productRankings: ProductClassifications = useMemo(
    () => analyticsService.getProductRankings(shopId, dateRange),
    [shopId, dateRange, refreshTick]
  );

  const inventoryData: InventoryAnalyticsData = useMemo(
    () => analyticsService.getInventoryAnalytics(shopId, dateRange.startTime, dateRange.endTime),
    [shopId, dateRange, refreshTick]
  );

  const insights: BusinessInsight[] = useMemo(
    () =>
      analyticsService.generateBusinessInsights(
        shopId,
        kpis,
        comparison,
        productRankings,
        categories,
        hourly
      ),
    [shopId, kpis, comparison, productRankings, categories, hourly, refreshTick]
  );

  // Range change handler
  const handleRangeChange = (preset: DateFilterPreset, customStart?: string, customEnd?: string) => {
    setIsLoading(true);
    const newRange = analyticsService.resolveDateRange(preset, customStart, customEnd);
    setDateRange(newRange);
    setIsLoading(false);
  };

  // Open report preview
  const handleOpenReport = (type: any) => {
    const rep = reportExportService.generateReport(shopId, type, dateRange);
    setActiveReport(rep);
    setIsReportOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Retail Intelligence & Analytics"
        description="Real-time sales turnover, margins, demand trends, and stock speed"
        badge={
          <Badge variant="yellow" dot>
            Live Data
          </Badge>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleOpenReport("custom_date")}
            >
              <FileSpreadsheet strokeWidth={1.5} className="w-4 h-4 text-[#16A34A]" />
              <span>Export CSV</span>
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={() => handleOpenReport("custom_date")}
            >
              <Printer strokeWidth={1.5} className="w-4 h-4" />
              <span>Print Report</span>
            </Button>
          </>
        }
      />

      {/* 2. Streamlined Date Filtering System */}
      <DateFilter
        currentRange={dateRange}
        onRangeChange={handleRangeChange}
        isLoading={isLoading}
      />

      {/* 3. Purposeful Analysis Tabs */}
      <Tabs
        value={activeView}
        onChange={(v) => setActiveView(v as AnalysisView)}
        items={[
          {
            value: "overview",
            label: "Store Overview",
            icon: <BarChart3 strokeWidth={1.5} className="w-4 h-4" />,
          },
          {
            value: "products",
            label: "Product Rankings & Margins",
            icon: <Package strokeWidth={1.5} className="w-4 h-4" />,
          },
          {
            value: "operations",
            label: "Peak Hours & Inventory Velocity",
            icon: <Clock strokeWidth={1.5} className="w-4 h-4" />,
          },
        ]}
      />

      {/* 4. Balanced 4-Card Executive KPI Grid */}
      <AnalyticsKpiCards kpis={kpis} comparison={comparison} />

      {/* 5. Sleek Store Insight Banner */}
      <BusinessInsightsSection insights={insights} />

      {/* 6. Context-Sensitive Visualizations */}
      {activeView === "overview" && (
        <div className="space-y-5">
          {/* Main Charts: Revenue Trend (2 cols) + Category Share (1 col) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2">
              <TimeSeriesChart
                data={timeSeries}
                granularity={dateRange.granularity}
                title="Store Turnover Over Time"
              />
            </div>

            <div className="lg:col-span-1">
              <CategorySalesChart categories={categories} />
            </div>
          </div>

          {/* Operational Secondary Grid: Peak Hours (1 col) + Inventory Flow (1 col) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <HourlyDistributionChart data={hourly} />
            <InventoryAnalyticsCard data={inventoryData} />
          </div>

          {/* Top Products Table */}
          <ProductPerformanceTable classifications={productRankings} />
        </div>
      )}

      {activeView === "products" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2">
              <ProductPerformanceTable classifications={productRankings} />
            </div>
            <div className="lg:col-span-1">
              <CategorySalesChart categories={categories} />
            </div>
          </div>
        </div>
      )}

      {activeView === "operations" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <HourlyDistributionChart data={hourly} />
            <InventoryAnalyticsCard data={inventoryData} />
          </div>
        </div>
      )}

      {/* Report Modal */}
      <ReportModal
        report={activeReport}
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
      />
    </div>
  );
}
