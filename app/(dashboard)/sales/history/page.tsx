"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useShop } from "@/hooks/useShop";
import { useToast } from "@/components/ui/Toast";
import { salesService } from "@/services/salesService";
import { Sale } from "@/types/sales";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ReceiptModal } from "@/components/sales/ReceiptModal";
import { formatINR } from "@/lib/utils";
import {
  Search,
  Receipt,
  ArrowUpRight,
  RotateCcw,
  X,
} from "lucide-react";

export default function SalesHistoryPage() {
  const { shop } = useShop();
  const { showToast } = useToast();
  const shopId = shop.id;

  const [sales, setSales] = useState<Sale[]>([]);
  const [search, setSearch] = useState("");
  const [selectedMethod, setSelectedMethod] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState<"all" | "completed" | "refunded">("all");

  // Receipt Modal
  const [activeInvoice, setActiveInvoice] = useState<Sale | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  // Refund Confirm Modal
  const [refundTarget, setRefundTarget] = useState<Sale | null>(null);
  const [refundReason, setRefundReason] = useState("Customer return");

  const loadSales = useCallback(() => {
    let data = salesService.getSales(shopId, {
      search,
      paymentMethod: selectedMethod,
      saleType: selectedType,
    });
    if (selectedStatus !== "all") {
      data = data.filter((s) => s.status === selectedStatus);
    }
    setSales(data);
  }, [shopId, search, selectedMethod, selectedType, selectedStatus]);

  useEffect(() => {
    loadSales();
  }, [loadSales]);

  const openInvoice = (sale: Sale) => {
    setActiveInvoice(sale);
    setIsReceiptOpen(true);
  };

  const confirmRefund = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundTarget) return;
    const res = salesService.refundSale(shopId, refundTarget.id, refundReason);
    if (res.sale) {
      showToast("Bill refunded & stock restored", {
        detail: `${res.sale.invoiceNumber} • Stock added back`,
        variant: "success",
      });
      if (activeInvoice?.id === res.sale.id) {
        setActiveInvoice(res.sale);
      }
      setRefundTarget(null);
      setRefundReason("Customer return");
      loadSales();
    } else {
      showToast(res.error || "Could not refund invoice", { variant: "error" });
    }
  };

  const completedSales = sales.filter((s) => s.status === "completed");
  const totalRevenue = completedSales.reduce((sum, s) => sum + s.totalAmount, 0);
  const refundedCount = sales.filter((s) => s.status === "refunded").length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#ECECE6]">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A] tracking-tight">
            Sales History
          </h1>
          <p className="text-sm text-[#5F6368] mt-0.5 tabular-nums">
            {sales.length} invoices ({refundedCount} refunded)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/sales/pos">
            <Button variant="primary" size="sm">
              <Receipt strokeWidth={1.5} className="w-4 h-4" />
              <span>New Bill</span>
            </Button>
          </Link>
          <Link href="/sales/udhar">
            <Button variant="outline" size="sm">
              <span>Udhar Ledger</span>
            </Button>
          </Link>
          <Link href="/sales/daily-summary">
            <Button variant="outline" size="sm">
              <span>Daily Summary</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Control Strip */}
      <div className="surface-card p-4 space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search strokeWidth={1.5} className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5F6368]" />
            <input
              type="text"
              placeholder="Search by invoice #, customer name, or item..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-11 pl-10 pr-3 rounded-xl border border-[#ECECE6] text-sm text-[#1A1A1A] bg-[#FAFAF7] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedMethod}
              onChange={(e) => setSelectedMethod(e.target.value)}
              aria-label="Filter by payment method"
              className="min-h-[44px] px-3 rounded-xl border border-[#ECECE6] text-xs font-medium text-[#1A1A1A] bg-[#FAFAF7] focus:outline-none"
            >
              <option value="all">All Payment Modes</option>
              <option value="cash">Cash</option>
              <option value="upi">UPI</option>
              <option value="split">Split (Cash + UPI)</option>
              <option value="credit">Udhar (Credit)</option>
              <option value="card">Card</option>
              <option value="other">Other</option>
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as "all" | "completed" | "refunded")}
              aria-label="Filter by invoice status"
              className="min-h-[44px] px-3 rounded-xl border border-[#ECECE6] text-xs font-medium text-[#1A1A1A] bg-[#FAFAF7] focus:outline-none"
            >
              <option value="all">All Status</option>
              <option value="completed">Completed</option>
              <option value="refunded">Refunded</option>
            </select>

            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              aria-label="Filter by sale type"
              className="min-h-[44px] px-3 rounded-xl border border-[#ECECE6] text-xs font-medium text-[#1A1A1A] bg-[#FAFAF7] focus:outline-none"
            >
              <option value="all">All Sale Types</option>
              <option value="TRANSACTION">POS Transactions</option>
              <option value="DAILY_SUMMARY">Daily Summaries</option>
            </select>
          </div>
        </div>
      </div>

      {/* Sales Invoices Table */}
      <Card>
        <CardHeader className="pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <CardTitle>Invoices Ledger</CardTitle>
            <CardDescription className="tabular-nums">
              Showing {sales.length} records • Completed Total: {formatINR(totalRevenue)}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFAF7] border-b border-[#ECECE6] text-[11px] uppercase font-semibold tracking-wider text-[#5F6368]">
                <tr>
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Date / Time</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-3 text-center">Items</th>
                  <th className="py-3 px-3 text-center">Payment</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECECE6] font-normal">
                {sales.length === 0 ? (
                  <tr>
                    <td colSpan={8}>
                      <EmptyState
                        icon={<Receipt strokeWidth={1.5} className="w-7 h-7" />}
                        title="No sales found"
                        description="Use the Billing Counter to complete a sale or clear your filters."
                        action={
                          <Link href="/sales/pos">
                            <Button variant="primary" size="sm">
                              <Receipt strokeWidth={1.5} className="w-4 h-4" />
                              <span>Start a Sale</span>
                            </Button>
                          </Link>
                        }
                      />
                    </td>
                  </tr>
                ) : (
                  sales.map((s) => (
                    <tr
                      key={s.id}
                      onClick={() => openInvoice(s)}
                      className="hover:bg-[#FAFAF7] transition-colors cursor-pointer group"
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-[#1A1A1A]">
                        {s.invoiceNumber}
                      </td>

                      <td className="py-3.5 px-4 font-mono text-[11px] text-[#5F6368]">
                        <div>{s.saleDate}</div>
                        <div className="text-[10px]">
                          {new Date(s.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-[#1A1A1A] truncate max-w-[160px]">
                        <div>{s.customerName || "Walk-in Customer"}</div>
                        {s.customerPhone && (
                          <div className="text-[10px] text-[#5F6368] font-mono">{s.customerPhone}</div>
                        )}
                      </td>

                      <td className="py-3.5 px-3 text-center font-mono text-[#5F6368]">
                        <span className="bg-[#FAFAF7] border border-[#ECECE6] px-2 py-0.5 rounded-full">
                          {s.items.length} items
                        </span>
                      </td>

                      <td className="py-3.5 px-3 text-center">
                        <Badge
                          variant={
                            s.paymentMethod === "credit"
                              ? "warning"
                              : s.paymentMethod === "split"
                              ? "yellow"
                              : s.paymentMethod === "cash"
                              ? "healthy"
                              : "neutral"
                          }
                        >
                          {s.paymentMethod === "split"
                            ? "Cash + UPI"
                            : s.paymentMethod === "credit"
                            ? "Udhar"
                            : s.paymentMethod.toUpperCase()}
                        </Badge>
                      </td>

                      <td className="py-3.5 px-3 text-center">
                        {s.status === "refunded" ? (
                          <Badge variant="critical" dot>
                            Refunded
                          </Badge>
                        ) : (
                          <Badge variant="healthy" dot>
                            Completed
                          </Badge>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums">
                        <span className={s.status === "refunded" ? "line-through text-[#5F6368]" : "text-[#1A1A1A]"}>
                          {formatINR(s.totalAmount)}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {s.status === "completed" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                setRefundTarget(s);
                              }}
                              className="text-[#B91C1C] border-[#FECACA] hover:bg-[#FEE2E2]/60"
                            >
                              <RotateCcw strokeWidth={1.5} className="w-3.5 h-3.5" />
                              <span>Refund</span>
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              openInvoice(s);
                            }}
                          >
                            <span>View</span>
                            <ArrowUpRight strokeWidth={1.5} className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Refund Confirmation Modal */}
      {refundTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm invoice refund"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <Card className="max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#1A1A1A]">
                  Refund {refundTarget.invoiceNumber}?
                </h2>
                <p className="text-xs text-[#5F6368] mt-1">
                  All {refundTarget.items.length} item line(s) will be added back to inventory stock and marked as returned.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRefundTarget(null)}
                aria-label="Close refund dialog"
                className="min-w-[44px] min-h-[44px] -mt-2 -mr-2 flex items-center justify-center rounded-xl text-[#5F6368] hover:text-[#1A1A1A] cursor-pointer"
              >
                <X strokeWidth={1.5} className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={confirmRefund} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
                  Reason for return / refund
                </label>
                <input
                  type="text"
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder="e.g. Damaged item, wrong product"
                  required
                  className="w-full h-11 px-3 rounded-xl border border-[#ECECE6] text-sm text-[#1A1A1A] bg-[#FAFAF7] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-[#FAFAF7] border border-[#ECECE6] flex items-center justify-between text-xs">
                <span className="text-[#5F6368]">Bill Amount</span>
                <span className="font-bold text-[#1A1A1A] tabular-nums">
                  {formatINR(refundTarget.totalAmount)}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setRefundTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="danger" size="sm">
                  <RotateCcw strokeWidth={1.5} className="w-3.5 h-3.5" />
                  <span>Confirm Refund &amp; Restore Stock</span>
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Invoice Receipt Modal */}
      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => {
          setIsReceiptOpen(false);
          setActiveInvoice(null);
        }}
        sale={activeInvoice}
        onRefundClick={(sale) => {
          setIsReceiptOpen(false);
          setRefundTarget(sale);
        }}
      />
    </div>
  );
}
