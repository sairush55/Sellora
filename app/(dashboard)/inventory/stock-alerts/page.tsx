"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  AlertTriangle,
  AlertOctagon,
  RotateCw,
  Clock,
  ArrowRight,
  CheckCircle2,
  CalendarClock,
} from "lucide-react";
import { useShop } from "@/hooks/useShop";
import { useDataRefresh } from "@/hooks/useDataRefresh";
import { stockIntelligenceService } from "@/services/stockIntelligenceService";
import { productService } from "@/services/productService";

export default function StockAlertsPage() {
  const { shop } = useShop();
  const shopId = shop?.id || "shop-1";
  const { refreshTick } = useDataRefresh();

  const recommendations = useMemo(() => {
    void refreshTick;
    return stockIntelligenceService.getRecommendations(shopId);
  }, [shopId, refreshTick]);

  const expiryAlerts = useMemo(() => {
    void refreshTick;
    return productService.getExpiryAlerts(shopId, 30);
  }, [shopId, refreshTick]);

  const alerts = useMemo(() => {
    const list: Array<{
      id: string;
      product: string;
      sku: string;
      category: string;
      type: "critical" | "warning" | "deadstock" | "expiry";
      message: string;
      action: string;
      link: string;
    }> = [];

    expiryAlerts.forEach((exp) => {
      list.push({
        id: `exp-${exp.productId}-${exp.batchNumber || exp.expiryDate}`,
        product: exp.productName,
        sku: exp.sku,
        category: exp.batchNumber ? `Batch ${exp.batchNumber}` : "Expiry",
        type: exp.severity === "expired" ? "critical" : "expiry",
        message:
          exp.daysLeft < 0
            ? `Expired ${Math.abs(exp.daysLeft)} day(s) ago (${exp.expiryDate}). ${exp.quantity} ${exp.unit} should be removed from shelves.`
            : `Expires in ${exp.daysLeft} day(s) (${exp.expiryDate}) — ${exp.quantity} ${exp.unit} remaining.`,
        action: "Manage Batches",
        link: "/inventory/products",
      });
    });

    recommendations.forEach((r) => {
      if (r.stockStatus === "OUT_OF_STOCK" || r.stockStatus === "CRITICAL") {
        list.push({
          id: `crit-${r.productId}`,
          product: r.productName,
          sku: r.sku,
          category: r.category,
          type: "critical",
          message:
            r.stockStatus === "OUT_OF_STOCK"
              ? `Immediate stockout: 0 ${r.unit} remain in inventory.`
              : `Critical stock risk: Only ${r.currentStock} ${r.unit} remain (${r.daysRemaining} days left). Lead time: ${r.supplierLeadTime} days.`,
          action: `Reorder ${r.recommendedQuantity} ${r.unit}`,
          link: "/inventory/reorders",
        });
      } else if (r.stockStatus === "LOW") {
        list.push({
          id: `low-${r.productId}`,
          product: r.productName,
          sku: r.sku,
          category: r.category,
          type: "warning",
          message: `Low stock: ${r.currentStock} ${r.unit} remain (Reorder level: ${r.reorderPoint} ${r.unit}). Daily sales: ${r.demand.avgDailyDemand}/day.`,
          action: `Queue ${r.recommendedQuantity} ${r.unit}`,
          link: "/inventory/reorders",
        });
      } else if (r.stockStatus === "OVERSTOCK") {
        list.push({
          id: `over-${r.productId}`,
          product: r.productName,
          sku: r.sku,
          category: r.category,
          type: "deadstock",
          message: `Overstocked: ${r.currentStock} ${r.unit} (${r.daysRemaining} days cover). Tied value: ₹${Math.round(r.currentStock * (r.costPrice || 0)).toLocaleString("en-IN")}.`,
          action: "Review Stock",
          link: "/inventory/products",
        });
      }
    });

    return list;
  }, [recommendations, expiryAlerts]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#ECECE6]">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A] tracking-tight">
            Stock &amp; Expiry Alerts
          </h1>
          <p className="text-sm text-[#5F6368] mt-0.5">
            Products running low, out of stock, overstocked, or nearing expiry within 30 days
          </p>
        </div>

        <Link href="/inventory/reorders">
          <Button variant="primary" size="sm">
            <RotateCw strokeWidth={1.5} className="w-3.5 h-3.5" />
            <span>View Reorder List</span>
          </Button>
        </Link>
      </div>

      {alerts.length === 0 ? (
        <Card className="p-8 text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-[#DCFCE7] flex items-center justify-center text-[#16A34A] mb-3">
            <CheckCircle2 strokeWidth={1.5} className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-[#1A1A1A]">All stock &amp; expiry checks look good!</h2>
          <p className="text-xs text-[#5F6368] max-w-sm mx-auto mt-1">
            Every product has healthy stock and no items are expiring within the next 30 days.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <Card
              key={alert.id}
              className={`p-4 transition-colors ${
                alert.type === "critical"
                  ? "border-[#FECACA] bg-[#FEE2E2]/25"
                  : alert.type === "warning" || alert.type === "expiry"
                  ? "border-[#FED7AA] bg-[#FFEDD5]/30"
                  : "border-[#ECECE6] bg-white"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    {alert.type === "critical" && (
                      <AlertOctagon strokeWidth={1.5} className="w-5 h-5 text-[#DC2626] shrink-0" />
                    )}
                    {alert.type === "warning" && (
                      <AlertTriangle strokeWidth={1.5} className="w-5 h-5 text-[#EA580C] shrink-0" />
                    )}
                    {alert.type === "expiry" && (
                      <CalendarClock strokeWidth={1.5} className="w-5 h-5 text-[#EA580C] shrink-0" />
                    )}
                    {alert.type === "deadstock" && (
                      <Clock strokeWidth={1.5} className="w-5 h-5 text-[#5F6368] shrink-0" />
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-bold text-[#1A1A1A]">{alert.product}</h2>
                      <span className="text-[11px] font-mono text-[#5F6368]">({alert.sku})</span>
                      <Badge variant={alert.type === "critical" ? "critical" : alert.type === "expiry" || alert.type === "warning" ? "warning" : "neutral"}>
                        {alert.category}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#5F6368]">{alert.message}</p>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-2">
                  <Link href={alert.link}>
                    <Button
                      variant={alert.type === "critical" ? "danger" : "secondary"}
                      size="sm"
                    >
                      <span>{alert.action}</span>
                      <ArrowRight strokeWidth={1.5} className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
