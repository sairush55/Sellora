"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useShop } from "@/hooks/useShop";
import { useDataRefresh } from "@/hooks/useDataRefresh";
import { useToast } from "@/components/ui/Toast";
import { udharService } from "@/services/udharService";
import { customerService } from "@/services/customerService";
import { normalizeIndianPhone } from "@/lib/phone";
import { UdharCustomerSummary } from "@/types/udhar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatINR } from "@/lib/utils";
import {
  BookOpen,
  Search,
  Plus,
  IndianRupee,
  Phone,
  MessageCircle,
  CheckCircle2,
  ReceiptText,
  Edit2,
  X,
} from "lucide-react";

export default function UdharLedgerPage() {
  const { shop } = useShop();
  const { showToast } = useToast();
  const { refreshTick } = useDataRefresh();
  const shopId = shop.id;

  const [customers, setCustomers] = useState<UdharCustomerSummary[]>([]);
  const [search, setSearch] = useState("");
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  // Payment modal
  const [payTarget, setPayTarget] = useState<UdharCustomerSummary | null>(null);
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payMethod, setPayMethod] = useState<"cash" | "upi" | "card">("cash");
  const [payNote, setPayNote] = useState("");

  // Manual Udhar Entry Modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newAmount, setNewAmount] = useState<number>(0);
  const [newNote, setNewNote] = useState("");

  // Edit Customer Name Modal (Only place saved customer names may be changed)
  const [editTarget, setEditTarget] = useState<UdharCustomerSummary | null>(null);
  const [editName, setEditName] = useState("");

  const loadData = useCallback(() => {
    setCustomers(udharService.getCustomerSummaries(shopId));
  }, [shopId]);

  useEffect(() => {
    loadData();
  }, [loadData, refreshTick]);

  const filtered = customers.filter((c) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      c.customerName.toLowerCase().includes(q) ||
      (c.customerPhone && c.customerPhone.toLowerCase().includes(q))
    );
  });

  const totalOutstanding = customers.reduce((sum, c) => sum + c.outstandingBalance, 0);
  const activeDebtors = customers.filter((c) => c.outstandingBalance > 0).length;
  const totalCollected = customers.reduce((sum, c) => sum + c.totalPaid, 0);

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    const res = udharService.recordRepayment(shopId, {
      customerKey: payTarget.customerKey,
      customerName: payTarget.customerName,
      customerPhone: payTarget.customerPhone,
      amount: payAmount,
      paymentMethod: payMethod,
      note: payNote,
    });
    if (res.entry) {
      showToast("Udhar payment recorded", {
        detail: `${payTarget.customerName} paid ${formatINR(payAmount)}`,
        variant: "success",
      });
      setPayTarget(null);
      setPayAmount(0);
      setPayNote("");
      loadData();
    } else {
      showToast(res.error || "Could not record payment", { variant: "error" });
    }
  };

  const handleAddManualUdhar = (e: React.FormEvent) => {
    e.preventDefault();
    const normPhone = normalizeIndianPhone(newPhone);
    if (!normPhone.isValid) {
      showToast(normPhone.error || "Enter a valid 10-digit Indian mobile number.", {
        variant: "error",
      });
      return;
    }
    const custRes = customerService.createOrGetCustomer(shopId, {
      name: newName,
      phone: normPhone.digits,
    });
    if (!custRes.customer) {
      showToast(custRes.error || "Could not validate customer", { variant: "error" });
      return;
    }

    const res = udharService.recordCreditCharge(shopId, {
      customerName: custRes.customer.name,
      customerPhone: custRes.customer.phone,
      amount: newAmount,
      note: newNote || "Opening / manual Udhar balance",
    });
    if (res.entry) {
      showToast("Customer Udhar added", {
        detail: `${res.entry.customerName} • ${formatINR(res.entry.amount)}`,
        variant: "success",
      });
      setIsAddOpen(false);
      setNewName("");
      setNewPhone("");
      setNewAmount(0);
      setNewNote("");
      loadData();
    } else {
      showToast(res.error || "Could not add entry", { variant: "error" });
    }
  };

  const handleSaveNameEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    const trimmed = editName.trim();
    if (trimmed.length < 2) {
      showToast("Customer name must be at least 2 characters.", { variant: "error" });
      return;
    }
    if (editTarget.customerPhone) {
      const res = customerService.updateCustomerName(shopId, editTarget.customerPhone, trimmed);
      if (!res.customer) {
        showToast(res.error || "Could not update name", { variant: "error" });
        return;
      }
    } else {
      udharService.renameCustomer(shopId, editTarget.customerKey, trimmed);
    }
    showToast("Customer name updated", { detail: trimmed, variant: "success" });
    setEditTarget(null);
    setEditName("");
    loadData();
  };

  const openWhatsAppReminder = (cust: UdharCustomerSummary) => {
    const msg = `Namaste ${cust.customerName}, your pending balance at ${shop.name || "our shop"} is ₹${cust.outstandingBalance.toFixed(2)}. Thank you!`;
    const digits = (cust.customerPhone || "").replace(/\D+/g, "");
    const phone = digits.length === 10 ? `91${digits}` : digits.length >= 11 ? digits : "";
    const url = phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Customer Credit (Udhar) Ledger
          </h1>
          <p className="text-sm text-[#475569] mt-0.5">
            Track pending khata balances from credit bills and record customer repayments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" onClick={() => setIsAddOpen(true)}>
            <Plus strokeWidth={1.5} className="w-4 h-4" />
            <span>Add Manual Entry</span>
          </Button>
          <Link href="/sales/pos">
            <Button variant="primary" size="sm">
              <ReceiptText strokeWidth={1.5} className="w-4 h-4" />
              <span>Bill on Udhar</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
            Total Pending Receivable
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#C2410C] tabular-nums">
            {formatINR(totalOutstanding)}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
            Customers With Dues
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#0F172A] tabular-nums">
            {activeDebtors}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
            Total Collected Back
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#16A34A] tabular-nums">
            {formatINR(totalCollected)}
          </p>
        </Card>
      </div>

      {/* Search */}
      <div className="surface-card p-3.5">
        <div className="relative max-w-md">
          <Search strokeWidth={1.5} className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer name or phone number..."
            className="w-full h-11 pl-10 pr-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm text-[#0F172A] focus:outline-none"
          />
        </div>
      </div>

      {/* Customer Accounts List */}
      <Card>
        <CardHeader>
          <CardTitle>Customer Accounts</CardTitle>
          <CardDescription>
            Click any customer to view bill-by-bill credit &amp; payment history
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<BookOpen strokeWidth={1.5} className="w-7 h-7" />}
                title="No Udhar records yet"
                description="Select 'Udhar (Credit)' when completing a bill in POS or add an opening balance here."
                action={
                  <Button variant="primary" size="sm" onClick={() => setIsAddOpen(true)}>
                    Add First Udhar Entry
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {filtered.map((cust) => {
                const isExpanded = expandedKey === cust.customerKey;
                return (
                  <div key={cust.customerKey} className="transition-colors">
                    <div
                      onClick={() => setExpandedKey(isExpanded ? null : cust.customerKey)}
                      className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8FAFC] cursor-pointer"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-[#0F172A]">
                            {cust.customerName}
                          </h3>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditTarget(cust);
                              setEditName(cust.customerName);
                            }}
                            title="Edit customer name"
                            aria-label={`Edit name for ${cust.customerName}`}
                            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-md text-[#475569] hover:text-[#0F172A] hover:bg-[#E2E8F0]/70 transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {cust.outstandingBalance === 0 ? (
                            <Badge variant="healthy" dot>
                              Settled
                            </Badge>
                          ) : (
                            <Badge variant="warning" dot>
                              Due
                            </Badge>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-[#475569]">
                          {cust.customerPhone && (
                            <span className="inline-flex items-center gap-1 font-mono">
                              <Phone strokeWidth={1.5} className="w-3.5 h-3.5" />
                              {cust.customerPhone}
                            </span>
                          )}
                          <span className="tabular-nums">
                            Total Credit: {formatINR(cust.totalCredit)} • Paid: {formatINR(cust.totalPaid)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <div className="text-right mr-2 tabular-nums">
                          <span className="text-[11px] uppercase tracking-wider text-[#475569] block">
                            Balance Due
                          </span>
                          <span
                            className={`text-base font-bold ${
                              cust.outstandingBalance > 0 ? "text-[#C2410C]" : "text-[#16A34A]"
                            }`}
                          >
                            {formatINR(cust.outstandingBalance)}
                          </span>
                        </div>

                        {cust.outstandingBalance > 0 && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                openWhatsAppReminder(cust);
                              }}
                              className="border-[#BBF7D0] bg-[#DCFCE7]/40 text-[#15803D]"
                            >
                              <MessageCircle strokeWidth={1.5} className="w-3.5 h-3.5" />
                              <span>Remind</span>
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPayTarget(cust);
                                setPayAmount(cust.outstandingBalance);
                              }}
                            >
                              <IndianRupee strokeWidth={1.5} className="w-3.5 h-3.5" />
                              <span>Collect</span>
                            </Button>
                          </>
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="bg-[#F8FAFC] px-4 sm:px-6 py-4 border-t border-[#E2E8F0] space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
                          Ledger Entries ({cust.entries.length})
                        </p>
                        <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white">
                          {cust.entries.map((entry) => (
                            <div
                              key={entry.id}
                              className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                            >
                              <div>
                                <p className="font-semibold text-[#0F172A]">
                                  {entry.note}
                                </p>
                                <p className="text-[11px] text-[#475569] font-mono">
                                  {entry.date} • {entry.entryType}
                                  {entry.paymentMethod ? ` (${entry.paymentMethod.toUpperCase()})` : ""}
                                </p>
                              </div>
                              <span
                                className={`font-mono font-bold tabular-nums ${
                                  entry.entryType === "CHARGE"
                                    ? "text-[#C2410C]"
                                    : "text-[#16A34A]"
                                }`}
                              >
                                {entry.entryType === "CHARGE" ? "+" : "-"}
                                {formatINR(entry.amount)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Collect Payment Modal */}
      {payTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Collect Udhar payment"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <Card className="max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">
                  Collect Payment from {payTarget.customerName}
                </h2>
                <p className="text-xs text-[#475569] mt-0.5">
                  Pending balance: {formatINR(payTarget.outstandingBalance)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayTarget(null)}
                aria-label="Close payment modal"
                className="min-w-[44px] min-h-[44px] -mt-2 -mr-2 flex items-center justify-center text-[#475569] cursor-pointer"
              >
                <X strokeWidth={1.5} className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Amount Received (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={payTarget.outstandingBalance}
                  value={payAmount || ""}
                  onChange={(e) => setPayAmount(parseFloat(e.target.value) || 0)}
                  required
                  className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Payment Mode
                </label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as "cash" | "upi" | "card")}
                  className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                >
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="card">Card</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Note (Optional)
                </label>
                <input
                  type="text"
                  value={payNote}
                  onChange={(e) => setPayNote(e.target.value)}
                  placeholder="e.g. Paid part balance"
                  className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setPayTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  <CheckCircle2 strokeWidth={1.5} className="w-4 h-4" />
                  <span>Save Payment</span>
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Manual Udhar Modal */}
      {isAddOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add manual Udhar entry"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <Card className="max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <h2 className="text-lg font-bold text-[#0F172A]">
                Add Customer Udhar Entry
              </h2>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                aria-label="Close modal"
                className="min-w-[44px] min-h-[44px] -mt-2 -mr-2 flex items-center justify-center text-[#475569] cursor-pointer"
              >
                <X strokeWidth={1.5} className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddManualUdhar} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Customer Name
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Ramesh Sharma"
                  required
                  className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Mobile Number (10 digits, Required)
                </label>
                <input
                  type="tel"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  required
                  className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Credit Amount (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={newAmount || ""}
                  onChange={(e) => setNewAmount(parseFloat(e.target.value) || 0)}
                  required
                  className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Note (Optional)
                </label>
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="e.g. Previous khata balance"
                  className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsAddOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Save Udhar Entry
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
      {/* Edit Customer Name Modal */}
      {editTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit customer name"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <Card className="max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">Edit Customer Name</h2>
                <p className="text-xs text-[#475569] mt-0.5 font-mono">
                  {editTarget.customerPhone || editTarget.customerKey}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                aria-label="Close modal"
                className="min-w-[44px] min-h-[44px] -mt-2 -mr-2 flex items-center justify-center text-[#475569] cursor-pointer"
              >
                <X strokeWidth={1.5} className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveNameEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Customer Name (min 2 chars)
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  minLength={2}
                  required
                  className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setEditTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Save Name
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
