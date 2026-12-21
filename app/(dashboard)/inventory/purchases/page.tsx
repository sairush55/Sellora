"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useShop } from "@/hooks/useShop";
import { useDataRefresh } from "@/hooks/useDataRefresh";
import { useToast } from "@/components/ui/Toast";
import { purchaseService } from "@/services/purchaseService";
import { productService } from "@/services/productService";
import { supplierService } from "@/services/supplierService";
import { Product, PurchaseOrder, Supplier } from "@/types/inventory";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatINR } from "@/lib/utils";
import {
  Truck,
  Plus,
  Trash2,
  CheckCircle2,
  IndianRupee,
  X,
  PackagePlus,
} from "lucide-react";

interface LineDraft {
  productId: string;
  quantity: number;
  unitCost: number;
  batchNumber: string;
  expiryDate: string;
}

export default function PurchasesPage() {
  const { shop } = useShop();
  const { showToast } = useToast();
  const { refreshTick } = useDataRefresh();
  const shopId = shop.id;

  const [purchases, setPurchases] = useState<PurchaseOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  // Create Purchase Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [supplierId, setSupplierId] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const [supplierBillNo, setSupplierBillNo] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [lines, setLines] = useState<LineDraft[]>([]);
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [payMethod, setPayMethod] = useState<"cash" | "upi" | "bank_transfer" | "credit">("cash");
  const [notes, setNotes] = useState("");

  // Settle Supplier Balance Modal
  const [payTarget, setPayTarget] = useState<PurchaseOrder | null>(null);
  const [payBalanceAmt, setPayBalanceAmt] = useState<number>(0);

  const loadData = useCallback(() => {
    setPurchases(purchaseService.getPurchases(shopId));
    const prods = productService.getProducts(shopId);
    const sups = supplierService.getSuppliers(shopId);
    setProducts(prods);
    setSuppliers(sups);
  }, [shopId]);

  useEffect(() => {
    loadData();
  }, [loadData, refreshTick]);

  const openCreateModal = () => {
    const firstProd = products[0];
    const firstSup = suppliers[0];
    setSupplierId(firstSup?.id || "");
    setSupplierName(firstSup?.name || "");
    setSupplierBillNo("");
    setPurchaseDate(new Date().toISOString().split("T")[0]);
    setLines(
      firstProd
        ? [
            {
              productId: firstProd.id,
              quantity: firstProd.minOrderQuantity || 10,
              unitCost: firstProd.costPrice || 0,
              batchNumber: "",
              expiryDate: "",
            },
          ]
        : []
    );
    setPaidAmount(0);
    setPayMethod("cash");
    setNotes("");
    setIsCreateOpen(true);
  };

  const draftTotal = lines.reduce(
    (sum, l) => sum + (Number(l.quantity) || 0) * (Number(l.unitCost) || 0),
    0
  );

  const handleAddLine = () => {
    if (products.length === 0) return;
    const p = products[0];
    setLines((prev) => [
      ...prev,
      {
        productId: p.id,
        quantity: p.minOrderQuantity || 5,
        unitCost: p.costPrice || 0,
        batchNumber: "",
        expiryDate: "",
      },
    ]);
  };

  const handleSubmitPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    const res = purchaseService.createPurchase(shopId, {
      supplierId: supplierId || undefined,
      supplierName: supplierName || "Local Supplier",
      supplierBillNumber: supplierBillNo,
      purchaseDate,
      items: lines.map((l) => ({
        productId: l.productId,
        quantity: l.quantity,
        unitCost: l.unitCost,
        batchNumber: l.batchNumber,
        expiryDate: l.expiryDate,
      })),
      paidAmount: payMethod === "credit" ? paidAmount : paidAmount || draftTotal,
      paymentMethod: payMethod,
      notes,
    });

    if (res.purchase) {
      showToast("Purchase recorded & stock updated", {
        detail: `${res.purchase.purchaseNumber} • ${formatINR(res.purchase.totalAmount)}`,
        variant: "success",
      });
      setIsCreateOpen(false);
      loadData();
    } else {
      showToast(res.error || "Could not create purchase entry", { variant: "error" });
    }
  };

  const handleRecordSupplierPay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    const res = purchaseService.recordSupplierPayment(shopId, payTarget.id, payBalanceAmt);
    if (res.purchase) {
      showToast("Supplier payment saved", {
        detail: `${res.purchase.purchaseNumber} updated`,
        variant: "success",
      });
      setPayTarget(null);
      loadData();
    } else {
      showToast(res.error || "Payment failed", { variant: "error" });
    }
  };

  const totalSpent = purchases.reduce((sum, p) => sum + p.totalAmount, 0);
  const totalPayable = purchases.reduce((sum, p) => sum + p.balanceDue, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Purchase Entry &amp; Supplier Bills
          </h1>
          <p className="text-sm text-[#475569] mt-0.5">
            Record stock coming in from suppliers, update purchase cost &amp; batches, and track payable balances
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/inventory/suppliers">
            <Button variant="outline" size="sm">
              <Truck strokeWidth={1.5} className="w-4 h-4" />
              <span>Suppliers ({suppliers.length})</span>
            </Button>
          </Link>
          <Button
            variant="primary"
            size="sm"
            disabled={products.length === 0}
            onClick={openCreateModal}
          >
            <PackagePlus strokeWidth={1.5} className="w-4 h-4" />
            <span>New Purchase Entry</span>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
            Purchase Bills
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#0F172A] tabular-nums">
            {purchases.length}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
            Total Purchased
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#0F172A] tabular-nums">
            {formatINR(totalSpent)}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
            Payable to Suppliers
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#C2410C] tabular-nums">
            {formatINR(totalPayable)}
          </p>
        </Card>
      </div>

      {/* Purchases Table */}
      <Card>
        <CardHeader>
          <CardTitle>Purchase Ledger</CardTitle>
          <CardDescription>
            Every saved purchase automatically increases product stock and logs supplier batch details
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {purchases.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<Truck strokeWidth={1.5} className="w-7 h-7" />}
                title="No purchase entries yet"
                description={
                  products.length === 0
                    ? "Add products in your catalog first before recording supplier purchases."
                    : "Record incoming supplier stock bills here to keep purchase costs and payable balances tracked."
                }
                action={
                  products.length > 0 ? (
                    <Button variant="primary" size="sm" onClick={openCreateModal}>
                      Record First Purchase
                    </Button>
                  ) : (
                    <Link href="/inventory/products">
                      <Button variant="primary" size="sm">
                        Go to Products
                      </Button>
                    </Link>
                  )
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] uppercase font-semibold tracking-wider text-[#475569]">
                  <tr>
                    <th className="py-3 px-4">PO # / Bill</th>
                    <th className="py-3 px-4">Supplier</th>
                    <th className="py-3 px-3 text-center">Date</th>
                    <th className="py-3 px-3 text-center">Items</th>
                    <th className="py-3 px-4 text-right">Total</th>
                    <th className="py-3 px-4 text-right">Balance Due</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {purchases.map((po) => (
                    <tr key={po.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-bold text-[#0F172A]">{po.purchaseNumber}</div>
                        {po.supplierBillNumber && (
                          <div className="text-[11px] text-[#475569]">
                            Bill: {po.supplierBillNumber}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[#0F172A]">
                        {po.supplierName}
                      </td>
                      <td className="py-3.5 px-3 text-center font-mono text-[#475569]">
                        {po.purchaseDate}
                      </td>
                      <td className="py-3.5 px-3 text-center font-mono text-[#475569]">
                        {po.items.length} items
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-[#0F172A] tabular-nums">
                        {formatINR(po.totalAmount)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums">
                        <span className={po.balanceDue > 0 ? "text-[#C2410C]" : "text-[#16A34A]"}>
                          {formatINR(po.balanceDue)}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <Badge
                          variant={
                            po.paymentStatus === "paid"
                              ? "healthy"
                              : po.paymentStatus === "partial"
                              ? "warning"
                              : "critical"
                          }
                          dot
                        >
                          {po.paymentStatus === "paid"
                            ? "Paid"
                            : po.paymentStatus === "partial"
                            ? "Partial"
                            : "Unpaid"}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {po.balanceDue > 0 ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setPayTarget(po);
                              setPayBalanceAmt(po.balanceDue);
                            }}
                          >
                            <IndianRupee strokeWidth={1.5} className="w-3.5 h-3.5" />
                            <span>Pay Due</span>
                          </Button>
                        ) : (
                          <span className="text-[11px] text-[#475569]">Settled</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* New Purchase Modal */}
      {isCreateOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="New purchase entry"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 overflow-y-auto"
        >
          <Card className="max-w-3xl w-full my-8 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC]">
              <h2 className="text-base font-bold text-[#0F172A]">New Supplier Purchase Entry</h2>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                aria-label="Close modal"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#475569] cursor-pointer"
              >
                <X strokeWidth={1.5} className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitPurchase} className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">Supplier</label>
                  <select
                    value={supplierId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setSupplierId(id);
                      const sup = suppliers.find((s) => s.id === id);
                      if (sup) setSupplierName(sup.name);
                    }}
                    className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  >
                    <option value="">-- Direct / Custom Supplier --</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Supplier Name
                  </label>
                  <input
                    type="text"
                    value={supplierName}
                    onChange={(e) => setSupplierName(e.target.value)}
                    placeholder="Supplier name"
                    required
                    className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Supplier Bill # &amp; Date
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={supplierBillNo}
                      onChange={(e) => setSupplierBillNo(e.target.value)}
                      placeholder="INV-101"
                      className="w-1/2 h-11 px-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs"
                    />
                    <input
                      type="date"
                      value={purchaseDate}
                      onChange={(e) => setPurchaseDate(e.target.value)}
                      required
                      className="w-1/2 h-11 px-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Line Items */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
                    Purchased Items
                  </span>
                  <Button type="button" variant="outline" size="sm" onClick={handleAddLine}>
                    <Plus strokeWidth={1.5} className="w-3.5 h-3.5" />
                    <span>Add Row</span>
                  </Button>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {lines.map((line, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/70 grid grid-cols-1 sm:grid-cols-12 gap-2 items-end"
                    >
                      <div className="sm:col-span-4">
                        <label className="block text-[10px] text-[#475569] mb-1">Product</label>
                        <select
                          value={line.productId}
                          onChange={(e) => {
                            const id = e.target.value;
                            const prod = products.find((p) => p.id === id);
                            setLines((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, productId: id, unitCost: prod?.costPrice || 0 }
                                  : item
                              )
                            );
                          }}
                          className="w-full h-9 px-2 rounded-lg border border-[#E2E8F0] bg-white text-xs"
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.sku})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[10px] text-[#475569] mb-1">Qty</label>
                        <input
                          type="number"
                          min="1"
                          value={line.quantity || ""}
                          onChange={(e) =>
                            setLines((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, quantity: parseInt(e.target.value) || 0 }
                                  : item
                              )
                            )
                          }
                          className="w-full h-9 px-2 rounded-lg border border-[#E2E8F0] bg-white text-xs font-mono"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[10px] text-[#475569] mb-1">Cost/Unit (₹)</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={line.unitCost || ""}
                          onChange={(e) =>
                            setLines((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, unitCost: parseFloat(e.target.value) || 0 }
                                  : item
                              )
                            )
                          }
                          className="w-full h-9 px-2 rounded-lg border border-[#E2E8F0] bg-white text-xs font-mono"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[10px] text-[#475569] mb-1">Batch (Opt)</label>
                        <input
                          type="text"
                          placeholder="B-01"
                          value={line.batchNumber}
                          onChange={(e) =>
                            setLines((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, batchNumber: e.target.value } : item
                              )
                            )
                          }
                          className="w-full h-9 px-2 rounded-lg border border-[#E2E8F0] bg-white text-xs font-mono"
                        />
                      </div>

                      <div className="sm:col-span-2 flex items-center gap-1">
                        <div className="flex-1">
                          <label className="block text-[10px] text-[#475569] mb-1">Expiry</label>
                          <input
                            type="date"
                            value={line.expiryDate}
                            onChange={(e) =>
                              setLines((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, expiryDate: e.target.value } : item
                                )
                              )
                            }
                            className="w-full h-9 px-1.5 rounded-lg border border-[#E2E8F0] bg-white text-[11px]"
                          />
                        </div>
                        {lines.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setLines((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label="Remove row"
                            className="p-2 text-[#475569] hover:text-[#DC2626] cursor-pointer"
                          >
                            <Trash2 strokeWidth={1.5} className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Summary */}
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div>
                  <span className="text-xs text-[#475569] block">Total Bill Amount</span>
                  <span className="text-lg font-bold text-[#0F172A] tabular-nums">
                    {formatINR(draftTotal)}
                  </span>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Payment Mode
                  </label>
                  <select
                    value={payMethod}
                    onChange={(e) => {
                      const mode = e.target.value as "cash" | "upi" | "bank_transfer" | "credit";
                      setPayMethod(mode);
                      if (mode !== "credit" && paidAmount === 0) {
                        setPaidAmount(draftTotal);
                      }
                    }}
                    className="w-full h-10 px-3 rounded-xl border border-[#E2E8F0] bg-white text-xs font-semibold"
                  >
                    <option value="cash">Cash (Paid in full / part)</option>
                    <option value="upi">UPI</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="credit">On Credit (Pay Later)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Paid Now (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max={draftTotal}
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(parseFloat(e.target.value) || 0)}
                    className="w-full h-10 px-3 rounded-xl border border-[#E2E8F0] bg-white text-sm font-mono font-bold"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  <CheckCircle2 strokeWidth={1.5} className="w-4 h-4" />
                  <span>Save Purchase &amp; Receive Stock</span>
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Record Supplier Payment Modal */}
      {payTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pay supplier balance"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <Card className="max-w-md w-full p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0F172A]">
              Pay Balance for {payTarget.purchaseNumber}
            </h2>
            <form onSubmit={handleRecordSupplierPay} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Amount Paid to {payTarget.supplierName} (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={payTarget.balanceDue}
                  value={payBalanceAmt || ""}
                  onChange={(e) => setPayBalanceAmt(parseFloat(e.target.value) || 0)}
                  required
                  className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] font-mono text-sm font-bold"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setPayTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Save Payment
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
