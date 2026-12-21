"use client";

import React, { useState, useMemo } from "react";
import { useShop } from "@/hooks/useShop";
import { useDataRefresh } from "@/hooks/useDataRefresh";
import { stockIntelligenceService } from "@/services/stockIntelligenceService";
import { productService } from "@/services/productService";
import { supplierService } from "@/services/supplierService";
import { ReordersTable } from "@/components/intelligence/ReordersTable";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { CountUp } from "@/components/ui/CountUp";
import { formatINR } from "@/lib/utils";
import {
  RotateCw,
  ShoppingBag,
  AlertTriangle,
  FileSpreadsheet,
  Truck,
  Wallet,
} from "lucide-react";

export default function ReordersQueuePage() {
  const { shop } = useShop();
  const shopId = shop?.id || "shop-1";
  const { refreshTick } = useDataRefresh();

  const [refreshKey, setRefreshKey] = useState(0);

  const products = useMemo(() => {
    return productService.getProducts(shopId);
  }, [shopId, refreshKey, refreshTick]);

  const suppliers = useMemo(() => {
    return supplierService.getSuppliers(shopId);
  }, [shopId, refreshTick]);

  const recommendations = useMemo(() => {
    return stockIntelligenceService.getRecommendations(shopId);
  }, [shopId, refreshKey, refreshTick]);

  // Executive KPI summary calculations
  const actionableOrders = recommendations.filter(
    (r) => r.priority === "ORDER_NOW" || r.priority === "ORDER_SOON"
  );
  const criticalCount = recommendations.filter(
    (r) => r.stockStatus === "CRITICAL" || r.stockStatus === "OUT_OF_STOCK"
  ).length;
  const totalProcurementCapital = actionableOrders.reduce(
    (sum, r) => sum + r.estimatedCost,
    0
  );
  const distinctSuppliersCount = new Set(
    actionableOrders.map((r) => r.supplierName)
  ).size;

  const handleExportPOCSV = () => {
    if (typeof window === "undefined") return;

    const headers = [
      "Product Name",
      "SKU",
      "Category",
      "Supplier",
      "Current Stock",
      "Daily Demand",
      "Days Left",
      "Lead Time (Days)",
      "Reorder Point",
      "Recommended Order Qty",
      "Unit Cost (INR)",
      "Estimated Cost (INR)",
      "Priority",
      "Why Reasoning",
    ];

    const escapeCSV = (val: string | number | undefined): string => {
      if (val === undefined || val === null) return "";
      const str = String(val);
      if (str.includes(",") || str.includes('"') || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows = actionableOrders.map((r) => [
      escapeCSV(r.productName),
      escapeCSV(r.sku),
      escapeCSV(r.category),
      escapeCSV(r.supplierName),
      r.currentStock,
      r.demand.avgDailyDemand,
      r.daysRemaining,
      r.supplierLeadTime,
      r.reorderPoint,
      r.recommendedQuantity,
      r.costPrice,
      r.estimatedCost,
      escapeCSV(r.priority),
      escapeCSV(r.whyReasoning),
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `sellora_purchase_orders_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reorder List"
        description="Products you should reorder soon — based on your sales speed and current stock"
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportPOCSV}
              disabled={actionableOrders.length === 0}
            >
              <FileSpreadsheet strokeWidth={1.5} className="w-4 h-4 text-[#16A34A]" />
              <span>Export to CSV</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRefreshKey((k) => k + 1)}
            >
              <RotateCw strokeWidth={1.5} className="w-4 h-4" />
              <span>Refresh</span>
            </Button>
          </>
        }
      />

      {/* Executive Reorder Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Replenishments Needed"
          value={<CountUp value={actionableOrders.length} formatter={(v) => `${Math.round(v)} items`} />}
          subtitle="At or below reorder level"
          icon={<ShoppingBag strokeWidth={1.5} className="w-4 h-4 text-[#2563EB]" />}
        />
        <StatCard
          title="Critical Lead-Time Risks"
          value={<CountUp value={criticalCount} formatter={(v) => `${Math.round(v)} items`} />}
          subtitle="Days left <= supplier lead time"
          icon={<AlertTriangle strokeWidth={1.5} className="w-4 h-4 text-[#DC2626]" />}
        />
        <StatCard
          title="Est. Procurement Capital"
          value={<CountUp value={totalProcurementCapital} formatter={(v) => formatINR(Math.round(v))} />}
          subtitle="Required for suggested order quantities"
          icon={<Wallet strokeWidth={1.5} className="w-4 h-4 text-[#16A34A]" />}
        />
        <StatCard
          title="Vendors to Contact"
          value={<CountUp value={distinctSuppliersCount} formatter={(v) => `${Math.round(v)} suppliers`} />}
          subtitle="Linked to pending restock batches"
          icon={<Truck strokeWidth={1.5} className="w-4 h-4 text-[#0F172A]" />}
        />
      </div>

      {/* Interactive Recommendations Table */}
      <ReordersTable
        recommendations={recommendations}
        products={products}
        suppliers={suppliers}
        shopId={shopId}
        onDataRefresh={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  );
}
