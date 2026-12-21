"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useShop } from "@/hooks/useShop";
import { productService } from "@/services/productService";
import { dailySummaryService } from "@/services/dailySummaryService";
import { salesService } from "@/services/salesService";
import { Product } from "@/types/inventory";
import { DailySalesSummary, Sale } from "@/types/sales";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/Table";
import { ReceiptModal } from "@/components/sales/ReceiptModal";
import { formatINR } from "@/lib/utils";
import {
  Calendar,
  Zap,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Edit2,
  Eye,
  ArrowRight,
  Boxes,
  Plus,
  Minus,
  History,
} from "lucide-react";
import Link from "next/link";

export default function DailySummaryPage() {
  const { shop } = useShop();
  const shopId = shop.id;

  const [products, setProducts] = useState<Product[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );

  // Form State: Map of productId -> quantitySold
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState<string>("");

  // Duplicate Check & Mode
  const [existingSummary, setExistingSummary] = useState<DailySalesSummary | null>(null);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [viewingSummary, setViewingSummary] = useState<DailySalesSummary | null>(null);
  const [linkedSale, setLinkedSale] = useState<Sale | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState<boolean>(false);

  // Status and feedback
  const [feedback, setFeedback] = useState<{ message: string; type: "success" | "error" | "warning" } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Past summaries ledger
  const [pastSummaries, setPastSummaries] = useState<DailySalesSummary[]>([]);

  const loadData = () => {
    const p = productService.getProducts(shopId);
    setProducts(p);
    const summaries = dailySummaryService.getSummaries(shopId);
    setPastSummaries(summaries);
  };

  useEffect(() => {
    loadData();
  }, [shopId]);

  // Check duplicate summary whenever date changes
  useEffect(() => {
    const summary = dailySummaryService.getSummaryByDate(shopId, selectedDate);
    setExistingSummary(summary);
    setIsEditMode(false);
    setFeedback(null);

    // If a summary already exists, pre-load previous quantities in case user edits
    if (summary) {
      const qMap: Record<string, number> = {};
      summary.items.forEach((item) => {
        qMap[item.productId] = item.quantitySold;
      });
      setQuantities(qMap);
      setNotes(summary.notes || "");
    } else {
      setQuantities({});
      setNotes("");
    }
  }, [selectedDate, shopId]);

  const handleQuantityChange = (productId: string, val: number) => {
    setFeedback(null);
    setQuantities((prev) => ({
      ...prev,
      [productId]: Math.max(0, val || 0),
    }));
  };

  const handleQuickAdd = (productId: string, addVal: number) => {
    setQuantities((prev) => ({
      ...prev,
      [productId]: Math.max(0, (prev[productId] || 0) + addVal),
    }));
  };

  // Computations
  const summaryCalculation = useMemo(() => {
    let totalItems = 0;
    let totalRev = 0;

    products.forEach((p) => {
      const qty = quantities[p.id] || 0;
      if (qty > 0) {
        totalItems += qty;
        totalRev += qty * p.sellingPrice;
      }
    });

    return { totalItems, totalRev };
  }, [products, quantities]);

  // Submit NEW Daily Summary
  const handleSubmitNewSummary = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const items = Object.entries(quantities)
      .filter(([_, qty]) => qty > 0)
      .map(([productId, quantitySold]) => ({
        productId,
        quantitySold,
      }));

    if (items.length === 0) {
      setFeedback({
        message: "Please enter sales quantity for at least one product.",
        type: "error",
      });
      return;
    }

    setIsSubmitting(true);
    const result = dailySummaryService.submitDailySummary(shopId, {
      date: selectedDate,
      items,
      notes,
    });
    setIsSubmitting(false);

    if (result.summary) {
      setFeedback({
        message: `Daily summary for ${selectedDate} submitted! Reduced inventory for ${result.summary.items.length} products.`,
        type: "success",
      });
      setExistingSummary(result.summary);
      loadData();
    } else if (result.isDuplicate) {
      setFeedback({
        message: "Sales summary already exists for this date.",
        type: "warning",
      });
      setExistingSummary(result.existingSummary || null);
    } else {
      setFeedback({
        message: result.error || "Failed to submit daily summary",
        type: "error",
      });
    }
  };

  // Submit EDIT of existing Daily Summary (Differential update)
  const handleUpdateSummary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!existingSummary) return;

    setFeedback(null);
    const items = Object.entries(quantities).map(([productId, quantitySold]) => ({
      productId,
      quantitySold: quantitySold || 0,
    }));

    setIsSubmitting(true);
    const result = dailySummaryService.updateDailySummary(shopId, existingSummary.id, {
      date: selectedDate,
      items,
      notes,
    });
    setIsSubmitting(false);

    if (result.summary) {
      setFeedback({
        message: `Updated daily summary for ${selectedDate}. Inventory adjusted by difference!`,
        type: "success",
      });
      setExistingSummary(result.summary);
      setIsEditMode(false);
      loadData();
    } else {
      setFeedback({
        message: result.error || "Failed to update daily summary",
        type: "error",
      });
    }
  };

  const handleOpenReceipt = (summary: DailySalesSummary) => {
    if (summary.saleId) {
      const sale = salesService.getSaleById(shopId, summary.saleId);
      if (sale) {
        setLinkedSale(sale);
        setIsReceiptOpen(true);
        return;
      }
    }
    // Fallback if not linked directly
    setViewingSummary(summary);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Busy Merchant Mode"
        description="Turn end-of-day sales counts into automatic inventory deductions and sales records"
        badge={
          <Badge variant="healthy" dot>
            End-of-Day Entry
          </Badge>
        }
        actions={
          <>
            <Link href="/sales/pos">
              <Button variant="outline" size="sm">
                Switch to Counter POS
              </Button>
            </Link>
            <Link href="/sales/history">
              <Button variant="outline" size="sm">
                View All Invoices
              </Button>
            </Link>
          </>
        }
      />

      {/* Purpose Callout Card */}
      <div className="p-5 sm:p-6 rounded-[16px] bg-[#0F172A] text-white shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#93C5FD]">
            <Zap strokeWidth={1.5} className="w-4 h-4" />
            <span>TOO BUSY TO RECORD EVERY SALE?</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
            Enter today&apos;s total sales in seconds.
          </h2>
          <p className="text-xs sm:text-sm text-[#D4D4D8] max-w-xl leading-relaxed">
            Record daily item counts (for example: Rice 42, Oil 25, Biscuits 67). SELLORA updates your stock automatically and prevents duplicate entries for the same date.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-white/10 px-4 py-2.5 rounded-xl border border-white/15 text-right">
            <label htmlFor="summary-date" className="text-[11px] uppercase tracking-wider text-[#D4D4D8] block mb-0.5">
              Summary Date
            </label>
            <input
              id="summary-date"
              type="date"
              value={selectedDate}
              max={new Date().toISOString().split("T")[0]}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent [color-scheme:dark] text-xs font-semibold text-white focus:outline-none cursor-pointer tabular-nums"
            />
          </div>
        </div>
      </div>

      {/* DUPLICATE PROTECTION WARNING BANNER */}
      {existingSummary && !isEditMode && (
        <div className="p-4 rounded-[16px] bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle strokeWidth={1.5} className="w-5 h-5 text-[#9A3412] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">
                Sales summary already exists for this date.
              </h3>
              <p className="text-xs text-[#475569] mt-0.5 tabular-nums">
                Summary for {selectedDate} has already been saved:{" "}
                <strong>{existingSummary.totalItemsSold} items sold</strong> totaling{" "}
                <strong>{formatINR(existingSummary.totalRevenue)}</strong> across{" "}
                {existingSummary.items.length} products.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleOpenReceipt(existingSummary)}
            >
              <Eye strokeWidth={1.5} className="w-4 h-4" />
              <span>View Summary</span>
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsEditMode(true)}
            >
              <Edit2 strokeWidth={1.5} className="w-4 h-4" />
              <span>Edit Summary</span>
            </Button>
          </div>
        </div>
      )}

      {/* Feedback Notice */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
            feedback.type === "success"
              ? "bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0]"
              : feedback.type === "warning"
              ? "bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]"
              : "bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA]"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 strokeWidth={1.5} className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle strokeWidth={1.5} className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
            className="min-h-[44px] min-w-[44px] -my-2 -mr-2 flex items-center justify-center font-bold cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {/* EDIT MODE BANNER */}
      {isEditMode && (
        <div className="p-3.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Edit2 strokeWidth={1.5} className="w-4 h-4 shrink-0" />
            <span className="text-xs font-semibold">
              Editing Daily Summary for {selectedDate}. Stock adjusts only by the change amount.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsEditMode(false)}
            className="text-xs font-semibold text-[#0F172A] hover:underline cursor-pointer"
          >
            Cancel Edit
          </button>
        </div>
      )}

      {/* Main Entry Grid (Active if New OR Editing) */}
      {(!existingSummary || isEditMode) && (
        <form onSubmit={isEditMode ? handleUpdateSummary : handleSubmitNewSummary} className="space-y-4">
          <Card>
            <CardHeader className="pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <CardTitle>
                  {isEditMode ? `Edit Product Sales Counts (${selectedDate})` : `Enter Product Sales for ${selectedDate}`}
                </CardTitle>
                <CardDescription>
                  Enter quantity sold today. Stock updates automatically when saved.
                </CardDescription>
              </div>

              {/* Live calculations pill */}
              <div className="flex items-center gap-3 bg-[#F8FAFC] px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-xs tabular-nums">
                <div>
                  <span className="text-[#475569]">Total Items:</span>{" "}
                  <span className="font-bold text-[#0F172A]">{summaryCalculation.totalItems}</span>
                </div>
                <span className="text-[#E2E8F0]">|</span>
                <div>
                  <span className="text-[#475569]">Gross Sales:</span>{" "}
                  <span className="font-bold text-[#0F172A]">{formatINR(summaryCalculation.totalRev)}</span>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Product Name &amp; SKU</TableHead>
                    <TableHead className="text-center">Available Stock</TableHead>
                    <TableHead className="text-right">Unit Price</TableHead>
                    <TableHead className="text-center w-52">Quantity Sold</TableHead>
                    {isEditMode && <TableHead className="text-center">Change</TableHead>}
                    <TableHead className="text-right">Row Subtotal</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((p) => {
                    const qty = quantities[p.id] || 0;
                    const rowSubtotal = qty * p.sellingPrice;

                    let previousSold = 0;
                    if (isEditMode && existingSummary) {
                      const prevItem = existingSummary.items.find((i) => i.productId === p.id);
                      previousSold = prevItem ? prevItem.quantitySold : 0;
                    }
                    const delta = qty - previousSold;

                    return (
                      <TableRow key={p.id}>
                        <TableCell>
                          <div className="font-semibold text-[#0F172A]">{p.name}</div>
                          <div className="text-xs text-[#475569] tabular-nums">
                            {p.sku} • {p.categoryName || "General"}
                          </div>
                        </TableCell>

                        <TableCell className="text-center tabular-nums">
                          <span
                            className={`font-semibold ${
                              p.currentStock <= p.minStock ? "text-[#DC2626] font-bold" : "text-[#0F172A]"
                            }`}
                          >
                            {p.currentStock} {p.unit}
                          </span>
                        </TableCell>

                        <TableCell className="text-right text-[#475569] tabular-nums">
                          {formatINR(p.sellingPrice)}
                        </TableCell>

                        <TableCell className="text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <input
                              type="number"
                              min="0"
                              max={isEditMode ? p.currentStock + previousSold : p.currentStock}
                              value={qty || ""}
                              placeholder="0"
                              onChange={(e) => handleQuantityChange(p.id, parseInt(e.target.value) || 0)}
                              aria-label={`Quantity sold for ${p.name}`}
                              className="w-16 h-9 text-center text-xs font-bold rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] focus:outline-none focus:border-[#0F172A] tabular-nums"
                            />

                            {/* Quick increment helpers */}
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleQuickAdd(p.id, 5)}
                                className="min-h-[36px] px-2.5 text-xs font-semibold rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] hover:bg-[#EFF6FF] cursor-pointer tabular-nums"
                              >
                                +5
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQuickAdd(p.id, 10)}
                                className="min-h-[36px] px-2.5 text-xs font-semibold rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] hover:bg-[#EFF6FF] cursor-pointer tabular-nums"
                              >
                                +10
                              </button>
                            </div>
                          </div>
                        </TableCell>

                        {isEditMode && (
                          <TableCell className="text-center font-semibold tabular-nums">
                            {delta === 0 ? (
                              <span className="text-[#475569]">0</span>
                            ) : delta > 0 ? (
                              <span className="text-[#DC2626]">+{delta} (Deduct)</span>
                            ) : (
                              <span className="text-[#16A34A]">{delta} (Restore)</span>
                            )}
                          </TableCell>
                        )}

                        <TableCell className="text-right font-semibold text-[#0F172A] tabular-nums">
                          {formatINR(rowSubtotal)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Submission Bar */}
          <div className="surface-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-[#475569]">
              {isEditMode ? (
                <span>
                  Updating summary for <strong className="text-[#0F172A]">{selectedDate}</strong>. Only difference counts will be adjusted.
                </span>
              ) : (
                <span>
                  Confirming this summary will immediately reduce inventory for <strong className="text-[#0F172A]">{selectedDate}</strong>.
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {isEditMode && (
                <Button type="button" variant="outline" size="md" onClick={() => setIsEditMode(false)}>
                  Cancel Edit
                </Button>
              )}

              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={summaryCalculation.totalItems === 0 || isSubmitting}
                isLoading={isSubmitting}
              >
                {isEditMode ? "Save Summary Changes" : "Submit Daily Summary"}
              </Button>
            </div>
          </div>
        </form>
      )}

      {/* Past Daily Summaries Audit Log */}
      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div>
            <CardTitle>Previous Daily Summaries</CardTitle>
            <CardDescription>Saved end-of-day bulk entries</CardDescription>
          </div>
          <Badge variant="neutral" className="tabular-nums">
            {pastSummaries.length} summaries
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Date</TableHead>
                <TableHead>Products</TableHead>
                <TableHead className="text-center">Total Units Sold</TableHead>
                <TableHead className="text-right">Total Revenue</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pastSummaries.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={5} className="py-10 text-center text-[#475569]">
                    No past daily summaries submitted yet.
                  </TableCell>
                </TableRow>
              ) : (
                pastSummaries.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-semibold text-[#0F172A] tabular-nums">
                      {s.summaryDate}
                    </TableCell>

                    <TableCell className="text-[#475569] tabular-nums">
                      {s.items.length} products
                    </TableCell>

                    <TableCell className="text-center font-semibold text-[#0F172A] tabular-nums">
                      {s.totalItemsSold} units
                    </TableCell>

                    <TableCell className="text-right font-bold text-[#0F172A] tabular-nums">
                      {formatINR(s.totalRevenue)}
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenReceipt(s)}
                        >
                          <Eye strokeWidth={1.5} className="w-3.5 h-3.5" />
                          <span>View</span>
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedDate(s.summaryDate);
                            setIsEditMode(true);
                          }}
                        >
                          <Edit2 strokeWidth={1.5} className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Receipt Modal for viewing summary invoice */}
      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => {
          setIsReceiptOpen(false);
          setLinkedSale(null);
        }}
        sale={linkedSale}
      />
    </div>
  );
}
