"use client";

import React, { useRef } from "react";
import { Sale } from "@/types/sales";
import { ShopProfile } from "@/types/shop";
import { useShop } from "@/hooks/useShop";
import { useLanguage } from "@/hooks/useLanguage";
import { Button } from "@/components/ui/Button";
import { formatINR } from "@/lib/utils";
import {
  X,
  Printer,
  Download,
  Receipt,
  PlusCircle,
  MessageCircle,
  RotateCcw,
} from "lucide-react";

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  sale: Sale | null;
  onNewBill?: () => void;
  onRefundClick?: (sale: Sale) => void;
}

export function formatSalePaymentLabel(sale: Sale): string {
  if (sale.paymentMethod === "split" && sale.paymentSplit) {
    return `SPLIT (CASH ${formatINR(sale.paymentSplit.cash)} + UPI ${formatINR(sale.paymentSplit.upi)})`;
  }
  if (sale.paymentMethod === "credit") {
    const due = sale.creditAmount ?? sale.totalAmount;
    const paid = sale.paidAmount ?? 0;
    return paid > 0
      ? `UDHAR (Paid ${formatINR(paid)} • Due ${formatINR(due)})`
      : `UDHAR / CREDIT (${formatINR(due)} due)`;
  }
  return sale.paymentMethod.toUpperCase();
}

export function buildWhatsAppBillMessage(sale: Sale, shop: Partial<ShopProfile>): string {
  const lines: string[] = [
    `*${(shop.name || "SELLORA SHOP").trim()}*`,
    `Bill: ${sale.invoiceNumber}`,
    `Date: ${new Date(sale.createdAt).toLocaleString("en-IN")}`,
  ];

  if (sale.customerName && sale.customerName !== "Walk-in Customer") {
    lines.push(`Customer: ${sale.customerName}`);
  }

  lines.push("----------------");
  for (const item of sale.items) {
    lines.push(`${item.productName} x${item.quantity} = ₹${item.subtotal.toFixed(2)}`);
  }
  lines.push("----------------");
  lines.push(`Subtotal: ₹${sale.subtotal.toFixed(2)}`);
  if (sale.discount > 0) {
    lines.push(`Discount: -₹${sale.discount.toFixed(2)}`);
  }
  if (sale.tax > 0) {
    if (sale.taxType === "cgst_sgst") {
      const halfRate = ((sale.taxRate || 5) / 2).toFixed(1);
      const cgst = sale.cgst ?? sale.tax / 2;
      const sgst = sale.sgst ?? sale.tax - cgst;
      lines.push(`CGST @ ${halfRate}%: ₹${cgst.toFixed(2)}`);
      lines.push(`SGST @ ${halfRate}%: ₹${sgst.toFixed(2)}`);
    } else if (sale.taxType === "igst") {
      lines.push(`IGST @ ${(sale.taxRate || 5).toFixed(1)}%: ₹${sale.tax.toFixed(2)}`);
    } else {
      lines.push(`GST: ₹${sale.tax.toFixed(2)}`);
    }
  }
  lines.push(`*Total: ₹${sale.totalAmount.toFixed(2)}*`);
  lines.push(`Payment: ${formatSalePaymentLabel(sale)}`);
  if (sale.status === "refunded") {
    lines.push(`Status: REFUNDED`);
  }
  lines.push("Thank you for shopping with us!");
  return lines.join("\n");
}

export function buildWhatsAppBillUrl(sale: Sale, shop: Partial<ShopProfile>): string {
  const message = buildWhatsAppBillMessage(sale, shop);
  const digits = (sale.customerPhone || "").replace(/\D+/g, "");
  const formattedPhone =
    digits.length === 10
      ? `91${digits}`
      : digits.length >= 11
      ? digits
      : "";
  const encoded = encodeURIComponent(message);
  return formattedPhone
    ? `https://wa.me/${formattedPhone}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

export function ReceiptModal({
  isOpen,
  onClose,
  sale,
  onNewBill,
  onRefundClick,
}: ReceiptModalProps) {
  const { shop } = useShop();
  const { t } = useLanguage();
  const receiptRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !sale) return null;

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const handleWhatsAppShare = () => {
    if (typeof window === "undefined") return;
    const url = buildWhatsAppBillUrl(sale, shop);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleDownloadTextInvoice = () => {
    const lines = [
      "==================================================",
      `           ${(shop.name || "SELLORA RETAIL").toUpperCase()}`,
      "==================================================",
      `Invoice #:   ${sale.invoiceNumber}`,
      `Date/Time:   ${new Date(sale.createdAt).toLocaleString("en-IN")}`,
      ...(sale.customerName && sale.customerName.trim() && sale.customerName !== "Walk-in Customer"
        ? [`Customer:    ${sale.customerName.trim()}`]
        : []),
      ...(sale.customerPhone ? [`Phone:       ${sale.customerPhone}`] : []),
      `Status:      ${sale.status.toUpperCase()}`,
      "--------------------------------------------------",
      "Item                      Qty    Rate     Amount",
      "--------------------------------------------------",
      ...sale.items.map((item) => {
        const nameCol = item.productName.slice(0, 22).padEnd(24);
        const qtyCol = String(item.quantity).padStart(3);
        const rateCol = String(item.unitPrice).padStart(7);
        const amtCol = String(item.subtotal).padStart(10);
        return `${nameCol} ${qtyCol}  ${rateCol}  ${amtCol}`;
      }),
      "--------------------------------------------------",
      `Subtotal:                               ₹${sale.subtotal.toFixed(2)}`,
      sale.discount > 0 ? `Discount:                              -₹${sale.discount.toFixed(2)}` : "",
      ...(sale.tax > 0
        ? sale.taxType === "cgst_sgst"
          ? [
              `CGST @ ${((sale.taxRate || 5) / 2).toFixed(1)}%:                      +₹${(sale.cgst ?? sale.tax / 2).toFixed(2)}`,
              `SGST @ ${((sale.taxRate || 5) / 2).toFixed(1)}%:                      +₹${(sale.sgst ?? sale.tax - (sale.cgst ?? sale.tax / 2)).toFixed(2)}`,
            ]
          : sale.taxType === "igst"
          ? [`IGST @ ${(sale.taxRate || 5).toFixed(1)}%:                      +₹${sale.tax.toFixed(2)}`]
          : [`Tax (GST):                             +₹${sale.tax.toFixed(2)}`]
        : []),
      "--------------------------------------------------",
      `GRAND TOTAL:                            ₹${sale.totalAmount.toFixed(2)}`,
      `Payment:     ${formatSalePaymentLabel(sale)}`,
      "==================================================",
      "           Thank You! Visit Again.",
      `   ${shop.address || ""}`,
      `            Phone: ${shop.phone || ""}`,
      "==================================================",
    ].filter(Boolean);

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${sale.invoiceNumber}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="max-w-md w-full my-8 bg-white rounded-2xl shadow-2xl border border-[#ECECE6] overflow-hidden animate-in fade-in duration-150">
        {/* Top Control Bar (Hidden in Print) */}
        <div className="print:hidden flex items-center justify-between px-5 py-3.5 bg-[#1A1A1A] text-white">
          <div className="flex items-center gap-2">
            <Receipt strokeWidth={1.5} className="w-4 h-4 text-[#eab308]" />
            <span className="text-xs font-bold font-mono tracking-tight">
              Receipt: {sale.invoiceNumber}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="p-1 text-zinc-400 hover:text-white rounded-md transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Receipt Body (Formatted for Screen & Thermal Print) */}
        <div ref={receiptRef} className="p-6 bg-white text-[#1A1A1A] space-y-4 font-sans text-xs">
          {sale.status === "refunded" && (
            <div className="p-2.5 rounded-xl bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C] text-center font-bold">
              REFUNDED INVOICE {sale.refundReason ? `• ${sale.refundReason}` : ""}
            </div>
          )}

          {/* Shop Header */}
          <div className="text-center space-y-1 pb-4 border-b border-dashed border-zinc-300">
            <h2 className="text-base font-extrabold tracking-tight uppercase">
              {shop.name || "Your Shop"}
            </h2>
            {shop.ownerName && (
              <p className="text-[11px] font-semibold text-zinc-700">
                Proprietor: {shop.ownerName}
              </p>
            )}
            {shop.address && <p className="text-[11px] text-zinc-500">{shop.address}</p>}
            <p className="text-[11px] text-zinc-500 font-mono">
              {shop.phone ? `Phone: ${shop.phone}` : ""} {shop.gstin ? `• GSTIN: ${shop.gstin}` : ""}
            </p>
          </div>

          {/* Invoice Metadata */}
          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono py-1 border-b border-dashed border-zinc-200">
            <div>
              <span className="text-zinc-400 block text-[10px]">INVOICE NUMBER</span>
              <span className="font-bold text-zinc-900">{sale.invoiceNumber}</span>
            </div>
            <div className="text-right">
              <span className="text-zinc-400 block text-[10px]">DATE &amp; TIME</span>
              <span className="text-zinc-800">
                {new Date(sale.createdAt).toLocaleDateString("en-IN")}{" "}
                {new Date(sale.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
            {sale.customerName && sale.customerName.trim() && sale.customerName !== "Walk-in Customer" && (
              <div>
                <span className="text-zinc-400 block text-[10px]">CUSTOMER</span>
                <span className="font-semibold text-zinc-900">
                  {sale.customerName}
                  {sale.customerPhone ? ` (${sale.customerPhone})` : ""}
                </span>
              </div>
            )}
            <div
              className={
                sale.customerName && sale.customerName.trim() && sale.customerName !== "Walk-in Customer"
                  ? "text-right"
                  : "col-span-2 text-right"
              }
            >
              <span className="text-zinc-400 block text-[10px]">PAYMENT</span>
              <span className="font-bold uppercase text-[#713F12]">
                {formatSalePaymentLabel(sale)}
              </span>
            </div>
          </div>

          {/* Line Items Table */}
          <div>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 text-[10px] uppercase font-mono text-zinc-400 font-bold">
                <tr>
                  <th className="py-1.5">Item</th>
                  <th className="py-1.5 text-center">Qty</th>
                  <th className="py-1.5 text-right">Price</th>
                  <th className="py-1.5 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 font-normal">
                {sale.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2 pr-2">
                      <div className="font-semibold text-zinc-900 leading-snug">{item.productName}</div>
                      <div className="text-[10px] font-mono text-zinc-400">{item.sku}</div>
                    </td>
                    <td className="py-2 text-center font-mono font-medium">{item.quantity}</td>
                    <td className="py-2 text-right font-mono text-zinc-600">{formatINR(item.unitPrice)}</td>
                    <td className="py-2 text-right font-mono font-bold text-zinc-900">{formatINR(item.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals Summary */}
          <div className="pt-3 border-t border-dashed border-zinc-300 space-y-1.5 text-xs">
            <div className="flex justify-between text-zinc-500">
              <span>Subtotal:</span>
              <span className="font-mono text-zinc-800">{formatINR(sale.subtotal)}</span>
            </div>

            {sale.discount > 0 && (
              <div className="flex justify-between text-[#16A34A]">
                <span>Discount:</span>
                <span className="font-mono font-semibold">-{formatINR(sale.discount)}</span>
              </div>
            )}

            {sale.tax > 0 && (
              <>
                {sale.taxType === "cgst_sgst" ? (
                  <>
                    <div className="flex justify-between text-zinc-500">
                      <span>CGST @ {((sale.taxRate || 5) / 2).toFixed(1)}%:</span>
                      <span className="font-mono text-zinc-800">+{formatINR(sale.cgst ?? sale.tax / 2)}</span>
                    </div>
                    <div className="flex justify-between text-zinc-500">
                      <span>SGST @ {((sale.taxRate || 5) / 2).toFixed(1)}%:</span>
                      <span className="font-mono text-zinc-800">+{formatINR(sale.sgst ?? sale.tax - (sale.cgst ?? sale.tax / 2))}</span>
                    </div>
                  </>
                ) : sale.taxType === "igst" ? (
                  <div className="flex justify-between text-zinc-500">
                    <span>IGST @ {(sale.taxRate || 5).toFixed(1)}%:</span>
                    <span className="font-mono text-zinc-800">+{formatINR(sale.tax)}</span>
                  </div>
                ) : (
                  <div className="flex justify-between text-zinc-500">
                    <span>Tax (GST):</span>
                    <span className="font-mono text-zinc-800">+{formatINR(sale.tax)}</span>
                  </div>
                )}
              </>
            )}

            <div className="flex justify-between text-sm font-extrabold text-[#1A1A1A] pt-2 border-t border-zinc-200 tabular-nums">
              <span>TOTAL AMOUNT:</span>
              <span className="font-mono text-base text-[#1A1A1A]">{formatINR(sale.totalAmount)}</span>
            </div>
          </div>

          <div className="text-center pt-4 border-t border-dashed border-zinc-200 text-[10px] text-zinc-400 font-mono space-y-0.5">
            <p>Thank you for shopping with us!</p>
            <p className="text-[9px] text-zinc-300 pt-1">SELLORA</p>
          </div>
        </div>

        {/* Bottom Actions (Hidden in Print) */}
        <div className="print:hidden p-4 bg-[#FAFAF7] border-t border-[#ECECE6] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer strokeWidth={1.5} className="w-3.5 h-3.5" />
              <span>Print</span>
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownloadTextInvoice}>
              <Download strokeWidth={1.5} className="w-3.5 h-3.5" />
              <span>Download</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleWhatsAppShare}
              className="border-[#BBF7D0] bg-[#DCFCE7]/50 text-[#15803D] hover:bg-[#DCFCE7]"
            >
              <MessageCircle strokeWidth={1.5} className="w-3.5 h-3.5" />
              <span>{t.pos.whatsappShare}</span>
            </Button>
            {onRefundClick && sale.status === "completed" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onRefundClick(sale)}
                className="border-[#FECACA] text-[#B91C1C] hover:bg-[#FEE2E2]/60"
              >
                <RotateCcw strokeWidth={1.5} className="w-3.5 h-3.5" />
                <span>{t.pos.refundAction}</span>
              </Button>
            )}
          </div>

          {onNewBill && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                onClose();
                onNewBill();
              }}
            >
              <PlusCircle strokeWidth={1.5} className="w-3.5 h-3.5" />
              <span>{t.common.newBill}</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
