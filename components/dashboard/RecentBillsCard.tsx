"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../ui/Card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../ui/Table";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { EmptyState } from "../ui/EmptyState";
import { useShop } from "@/hooks/useShop";
import { useLanguage } from "@/hooks/useLanguage";
import { salesService } from "@/services/salesService";
import { formatINR } from "@/lib/utils";
import { Sale } from "@/types/sales";
import { ArrowRight, ReceiptText } from "lucide-react";

function getPaymentBadge(sale: Sale): {
  label: string;
  variant: "healthy" | "warning" | "critical" | "neutral" | "yellow";
} {
  if (sale.status === "refunded") {
    return { label: "Refunded", variant: "critical" };
  }
  switch (sale.paymentMethod) {
    case "upi":
      return { label: "UPI", variant: "healthy" };
    case "cash":
      return { label: "Cash", variant: "neutral" };
    case "split":
      return { label: "Cash + UPI", variant: "yellow" };
    case "credit":
      return {
        label: sale.creditAmount && sale.creditAmount > 0 ? "Udhar" : "Udhar (Paid)",
        variant: sale.creditAmount && sale.creditAmount > 0 ? "warning" : "healthy",
      };
    case "card":
      return { label: "Card", variant: "neutral" };
    default:
      return { label: "Paid", variant: "neutral" };
  }
}

export function RecentBillsCard() {
  const { shop } = useShop();
  const { t } = useLanguage();
  const shopId = shop?.id || "shop-1";

  const recentBills = useMemo(() => {
    return salesService.getSales(shopId).slice(0, 5);
  }, [shopId]);

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 gap-3 border-b border-[#E2E8F0]">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle>{t.dashboard.recentBills}</CardTitle>
            <Badge variant="neutral" className="tabular-nums">
              {recentBills.length}
            </Badge>
          </div>
          <CardDescription>{t.dashboard.recentBillsDesc}</CardDescription>
        </div>

        <Link href="/sales/history" className="shrink-0">
          <Button variant="outline" size="sm">
            <span>{t.dashboard.viewAll}</span>
            <ArrowRight strokeWidth={1.5} className="w-4 h-4" />
          </Button>
        </Link>
      </CardHeader>

      <CardContent className="p-0">
        {recentBills.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<ReceiptText strokeWidth={1.5} className="w-6 h-6" />}
              title={t.dashboard.noBillsYet}
              description={t.dashboard.noBillsDesc}
              action={
                <Link href="/sales/pos">
                  <Button variant="primary" size="sm">
                    {t.dashboard.createFirstBill}
                  </Button>
                </Link>
              }
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Bill #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentBills.map((sale) => {
                const badge = getPaymentBadge(sale);
                const timeStr = new Date(sale.createdAt).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                });

                return (
                  <TableRow key={sale.id}>
                    <TableCell>
                      <Link
                        href="/sales/history"
                        className="font-semibold text-[#0F172A] hover:underline tabular-nums"
                      >
                        {sale.invoiceNumber}
                      </Link>
                      <div className="text-xs text-[#475569] tabular-nums">{timeStr}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-[#0F172A] truncate max-w-[180px]">
                        {sale.customerName || t.dashboard.walkIn}
                      </div>
                      <div className="text-xs text-[#475569] tabular-nums">
                        {sale.items.length} {sale.items.length === 1 ? "item" : "items"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={badge.variant} dot>
                        {badge.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-semibold text-[#0F172A] tabular-nums">
                      {formatINR(sale.totalAmount)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
