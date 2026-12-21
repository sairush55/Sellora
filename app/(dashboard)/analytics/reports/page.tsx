"use client";

import React, { useState } from "react";
import { useShop } from "@/hooks/useShop";
import { ReportType, ReportDefinition } from "@/types/analytics";
import { analyticsService } from "@/services/analyticsService";
import { reportExportService } from "@/services/reportExportService";
import { ReportModal } from "@/components/analytics/ReportModal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  FileSpreadsheet,
  Printer,
  FileText,
  Calendar,
  Layers,
  TrendingUp,
  Package,
  Boxes,
  Eye,
} from "lucide-react";

interface ReportCardConfig {
  type: ReportType;
  title: string;
  description: string;
  defaultPreset: any;
  icon: React.ElementType;
  badge: string;
}

const REPORTS_CONFIG: ReportCardConfig[] = [
  {
    type: "daily_sales",
    title: "Daily Sales Report",
    description: "Hourly turnover profile, itemized unit counts, and average bill size for today.",
    defaultPreset: "today",
    icon: Calendar,
    badge: "Daily",
  },
  {
    type: "weekly_sales",
    title: "Weekly Sales Report",
    description: "Daily breakdown of revenues, bill volumes, and day-over-day pacing for the current week.",
    defaultPreset: "this_week",
    icon: TrendingUp,
    badge: "Weekly",
  },
  {
    type: "monthly_sales",
    title: "Monthly Sales Report",
    description: "Month-to-date sales ledger, category distribution, and margin analysis.",
    defaultPreset: "this_month",
    icon: Layers,
    badge: "Monthly",
  },
  {
    type: "yearly_sales",
    title: "Annual Sales Report",
    description: "12-month progression, seasonal peaks, annual turnover, and yearly growth.",
    defaultPreset: "this_year",
    icon: FileText,
    badge: "Annual",
  },
  {
    type: "custom_date",
    title: "Custom Period Report",
    description: "Consolidated financial audit and sales ledger for any user-defined date span.",
    defaultPreset: "last_30_days",
    icon: Calendar,
    badge: "Flexible",
  },
  {
    type: "inventory",
    title: "Inventory Valuation Report",
    description: "Warehouse stock levels, cost valuation, stockouts, and turnover velocity ratio.",
    defaultPreset: "last_30_days",
    icon: Boxes,
    badge: "Stock",
  },
  {
    type: "product_performance",
    title: "Product Performance Report",
    description: "SKU ranking matrix by units, gross revenue, margins, and sales trajectory (rising/declining).",
    defaultPreset: "last_30_days",
    icon: Package,
    badge: "SKU",
  },
];

export default function ReportsPage() {
  const { shop } = useShop();
  const shopId = shop?.id || "shop-1";

  const [activeReport, setActiveReport] = useState<ReportDefinition | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const getReportData = (type: ReportType, preset: any): ReportDefinition => {
    const range = analyticsService.resolveDateRange(preset);
    return reportExportService.generateReport(shopId, type, range);
  };

  const handlePreview = (type: ReportType, preset: any) => {
    const rep = getReportData(type, preset);
    setActiveReport(rep);
    setIsModalOpen(true);
  };

  const handleExportCSV = (type: ReportType, preset: any) => {
    const rep = getReportData(type, preset);
    reportExportService.exportToCSV(rep);
  };

  const handlePrint = (type: ReportType, preset: any) => {
    const rep = getReportData(type, preset);
    setActiveReport(rep);
    setIsModalOpen(true);
    setTimeout(() => {
      reportExportService.triggerPrintPDF();
    }, 300);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financial & Inventory Reports"
        description="Export spreadsheets and printable summaries generated from your shop records"
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleExportCSV("monthly_sales", "this_month")}
          >
            <FileSpreadsheet strokeWidth={1.5} className="w-4 h-4 text-[#16A34A]" />
            <span>Export Monthly (CSV)</span>
          </Button>
        }
      />

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {REPORTS_CONFIG.map((cfg) => {
          const Icon = cfg.icon;

          return (
            <div
              key={cfg.type}
              className="surface-card p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] flex items-center justify-center">
                    <Icon strokeWidth={1.5} className="w-5 h-5" />
                  </div>
                  <Badge variant="neutral">{cfg.badge}</Badge>
                </div>

                <h2 className="text-base font-bold text-[#0F172A] mt-3.5">
                  {cfg.title}
                </h2>
                <p className="text-sm text-[#475569] mt-1 leading-relaxed">
                  {cfg.description}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 mt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePreview(cfg.type, cfg.defaultPreset)}
                  className="flex-1"
                >
                  <Eye strokeWidth={1.5} className="w-4 h-4" />
                  <span>Preview</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExportCSV(cfg.type, cfg.defaultPreset)}
                  className="text-[#15803D] border-[#BBF7D0] hover:bg-[#DCFCE7]/50"
                  title="Export CSV"
                >
                  <FileSpreadsheet strokeWidth={1.5} className="w-4 h-4" />
                  <span>CSV</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePrint(cfg.type, cfg.defaultPreset)}
                  title="Print / Save PDF"
                >
                  <Printer strokeWidth={1.5} className="w-4 h-4" />
                  <span>PDF</span>
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Global Preview Modal */}
      <ReportModal
        report={activeReport}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
