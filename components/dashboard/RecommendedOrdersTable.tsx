"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../ui/Card";
import { useShop } from "@/hooks/useShop";
import { useLanguage } from "@/hooks/useLanguage";
import { stockIntelligenceService } from "@/services/stockIntelligenceService";
import { formatINR } from "@/lib/utils";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { EmptyState } from "../ui/EmptyState";
import { useToast } from "../ui/Toast";
import { ArrowRight, Check, ShoppingBag, CheckCircle2 } from "lucide-react";

export function RecommendedOrdersTable() {
  const { shop } = useShop();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const shopId = shop?.id || "shop-1";

  const recommendations = useMemo(() => {
    return stockIntelligenceService.getRecommendations(shopId);
  }, [shopId]);

  const [orderedIds, setOrderedIds] = useState<string[]>([]);

  const handleOrder = (id: string, name: string, qty: number, unit: string) => {
    setOrderedIds((prev) => [...prev, id]);
    showToast("Reorder drafted", {
      detail: `${name} (+${qty} ${unit}) added to reorder draft`,
      variant: "success",
    });
  };

  const actionableOrders = recommendations.filter(
    (o) => o.priority === "ORDER_NOW" || o.priority === "ORDER_SOON"
  );
  const displayOrders = actionableOrders.slice(0, 6);
  const totalReorderValue = actionableOrders.reduce((acc, o) => acc + o.estimatedCost, 0);
  const outCount = recommendations.filter((o) => o.stockStatus === "OUT_OF_STOCK").length;
  const lowCount = actionableOrders.length - outCount;

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 gap-3 border-b border-[#ECECE6]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>{t.dashboard.needsAttention}</CardTitle>
            {outCount > 0 && (
              <Badge variant="critical" dot>
                {outCount} {t.common.out}
              </Badge>
            )}
            {lowCount > 0 && (
              <Badge variant="warning" dot>
                {lowCount} {t.dashboard.lowStock}
              </Badge>
            )}
          </div>
          <CardDescription>
            {t.dashboard.needsAttentionDesc}
          </CardDescription>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {actionableOrders.length > 0 && (
            <div className="text-right hidden sm:block">
              <span className="text-[11px] uppercase tracking-wider text-[#5F6368] block">
                Est. Restock Cost
              </span>
              <span className="text-sm font-semibold text-[#1A1A1A] tabular-nums">
                {formatINR(totalReorderValue)}
              </span>
            </div>
          )}
          <Link href="/inventory/reorders">
            <Button variant="outline" size="sm">
              <span>{t.dashboard.allReorders} ({actionableOrders.length})</span>
              <ArrowRight strokeWidth={1.5} className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {displayOrders.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<CheckCircle2 strokeWidth={1.5} className="w-6 h-6 text-[#16A34A]" />}
              title={t.dashboard.allHealthyTitle}
              description={
                recommendations.length === 0
                  ? t.dashboard.noProductsDesc
                  : t.dashboard.allHealthyDesc
              }
              action={
                recommendations.length === 0 ? (
                  <Link href="/inventory/products">
                    <Button variant="primary" size="sm">
                      {t.dashboard.addProducts}
                    </Button>
                  </Link>
                ) : undefined
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAFAF7] border-b border-[#ECECE6] text-[12px] uppercase font-semibold tracking-wider text-[#5F6368]">
                <tr>
                  <th className="py-3 px-4">Item &amp; Supplier</th>
                  <th className="py-3 px-3 text-center">Stock / Min</th>
                  <th className="py-3 px-3 text-center">Suggested Order</th>
                  <th className="py-3 px-4 text-right">Est. Cost</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECECE6]">
                {displayOrders.map((order) => {
                  const isOrdered = orderedIds.includes(order.productId);
                  const isOut = order.stockStatus === "OUT_OF_STOCK" || order.currentStock <= 0;

                  return (
                    <tr key={order.productId} className="hover:bg-[#FAFAF7]/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#1A1A1A] truncate max-w-[230px]">
                          {order.productName}
                        </div>
                        <div className="text-xs text-[#5F6368] truncate max-w-[230px]">
                          {order.sku} • {order.supplierName || "Local supplier"}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-center tabular-nums">
                        <span className={`font-bold ${isOut ? "text-[#DC2626]" : "text-[#EA580C]"}`}>
                          {order.currentStock}
                        </span>
                        <span className="text-[#5F6368]"> / {order.reorderPoint}</span>
                      </td>

                      <td className="py-3.5 px-3 text-center tabular-nums">
                        {order.recommendedQuantity > 0 ? (
                          <span className="font-semibold text-[#713F12] bg-[#FEF9C3] px-2.5 py-1 rounded-full text-xs">
                            +{order.recommendedQuantity} {order.unit}
                          </span>
                        ) : (
                          <span className="text-[#5F6368] text-xs">—</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right font-semibold text-[#1A1A1A] tabular-nums">
                        {formatINR(order.estimatedCost)}
                      </td>

                      <td className="py-3.5 px-3 text-center">
                        <Badge variant={isOut ? "critical" : "warning"} dot>
                          {isOut ? "Out" : order.priority === "ORDER_NOW" ? "Low (Urgent)" : "Low"}
                        </Badge>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <Button
                          variant={isOrdered ? "outline" : "primary"}
                          size="sm"
                          disabled={isOrdered || order.recommendedQuantity === 0}
                          onClick={() =>
                            handleOrder(
                              order.productId,
                              order.productName,
                              order.recommendedQuantity,
                              order.unit
                            )
                          }
                          className={
                            isOrdered
                              ? "text-[#15803D] border-[#DCFCE7] bg-[#DCFCE7]/60"
                              : ""
                          }
                        >
                          {isOrdered ? (
                            <>
                              <Check strokeWidth={1.5} className="w-4 h-4" />
                              <span>{t.dashboard.drafted}</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag strokeWidth={1.5} className="w-4 h-4" />
                              <span>{t.dashboard.draftOrder}</span>
                            </>
                          )}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
