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

  if (
    sale.customerName &&
    sale.customerName !== "Walk-in" &&
    sale.customerName !== "Walk-in Customer"
  ) {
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
      const halfRate = Number(((sale.taxRate || 5) / 2).toFixed(2));
      const cgst = sale.cgst ?? sale.tax / 2;
      const sgst = sale.sgst ?? sale.tax - cgst;
      lines.push(`CGST @ ${halfRate}%: ₹${cgst.toFixed(2)}`);
      lines.push(`SGST @ ${halfRate}%: ₹${sgst.toFixed(2)}`);
    } else if (sale.taxType === "igst") {
      lines.push(`IGST @ ${Number((sale.taxRate || 5).toFixed(2))}%: ₹${sale.tax.toFixed(2)}`);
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
              `CGST @ ${Number(((sale.taxRate || 5) / 2).toFixed(2))}%:                      +₹${(sale.cgst ?? sale.tax / 2).toFixed(2)}`,
              `SGST @ ${Number(((sale.taxRate || 5) / 2).toFixed(2))}%:                      +₹${(sale.sgst ?? sale.tax - (sale.cgst ?? sale.tax / 2)).toFixed(2)}`,
            ]
          : sale.taxType === "igst"
          ? [`IGST @ ${Number((sale.taxRate || 5).toFixed(2))}%:                      +₹${sale.tax.toFixed(2)}`]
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
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Receipt ${sale.invoiceNumber}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto"
    >
      <div className="max-w-md w-full my-8 bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] overflow-hidden animate-in fade-in duration-150">
        {/* Top Control Bar (Hidden in Print) */}
        <div className="print:hidden flex items-center justify-between px-5 py-3 bg-[#0F172A] text-white">
          <div className="flex items-center gap-2">
            <Receipt strokeWidth={1.5} className="w-4 h-4 text-[#60A5FA]" />
            <span className="text-xs font-semibold tracking-tight tabular-nums">
              Receipt: {sale.invoiceNumber}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-[#A1A1AA] hover:text-white rounded-xl transition-colors cursor-pointer"
          >
            <X strokeWidth={1.5} className="w-5 h-5" />
          </button>
        </div>

        {/* Receipt Body (Formatted for Screen & Thermal Print) */}
        <div ref={receiptRef} className="p-6 bg-white text-[#0F172A] space-y-4 font-sans text-xs">
          {sale.status === "refunded" && (
            <div className="p-2.5 rounded-xl bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C] text-center font-bold">
              REFUNDED INVOICE {sale.refundReason ? `• ${sale.refundReason}` : ""}
            </div>
          )}

          {/* Shop Header */}
          <div className="text-center space-y-1 pb-4 border-b border-dashed border-[#E2E8F0]">
            <h2 className="text-base font-bold tracking-tight uppercase text-[#0F172A]">
              {shop.name || "Your Shop"}
            </h2>
            {shop.ownerName && (
              <p className="text-xs font-medium text-[#0F172A]">
                Proprietor: {shop.ownerName}
              </p>
            )}
            {shop.address && <p className="text-xs text-[#475569]">{shop.address}</p>}
            <p className="text-xs text-[#475569] tabular-nums">
              {shop.phone ? `Phone: ${shop.phone}` : ""} {shop.gstin ? `• GSTIN: ${shop.gstin}` : ""}
            </p>
          </div>

          {/* Invoice Metadata */}
          <div className="grid grid-cols-2 gap-2 text-xs py-1 border-b border-dashed border-[#E2E8F0] tabular-nums">
            <div>
              <span className="text-[#475569] block text-[10px] uppercase tracking-wider">Invoice Number</span>
              <span className="font-semibold text-[#0F172A]">{sale.invoiceNumber}</span>
            </div>
            <div className="text-right">
              <span className="text-[#475569] block text-[10px] uppercase tracking-wider">Date &amp; Time</span>
              <span className="text-[#0F172A]">
                {new Date(sale.createdAt).toLocaleDateString("en-IN")}{" "}
                {new Date(sale.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
            <div>
              <span className="text-[#475569] block text-[10px] uppercase tracking-wider">Customer</span>
              <span className="font-semibold text-[#0F172A]">
                {sale.customerName || "Walk-in"}
                {sale.customerPhone ? ` (${sale.customerPhone})` : ""}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[#475569] block text-[10px] uppercase tracking-wider">Payment</span>
              <span className="font-bold uppercase text-[#1D4ED8]">
                {formatSalePaymentLabel(sale)}
              </span>
            </div>
          </div>

          {/* Line Items Table */}
          <div>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2E8F0] text-[10px] uppercase text-[#475569] font-semibold tracking-wider">
                <tr>
                  <th className="py-1.5">Item</th>
                  <th className="py-1.5 text-center">Qty</th>
                  <th className="py-1.5 text-right">Price</th>
                  <th className="py-1.5 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] font-normal tabular-nums">
                {sale.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2 pr-2">
                      <div className="font-semibold text-[#0F172A] leading-snug">{item.productName}</div>
                      <div className="text-[10px] text-[#475569]">{item.sku}</div>
                    </td>
                    <td className="py-2 text-center font-medium">{item.quantity}</td>
                    <td className="py-2 text-right text-[#475569]">{formatINR(item.unitPrice)}</td>
                    <td className="py-2 text-right font-semibold text-[#0F172A]">{formatINR(item.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals Summary */}
          <div className="pt-3 border-t border-dashed border-[#E2E8F0] space-y-1.5 text-xs tabular-nums">
            <div className="flex justify-between text-[#475569]">
              <span>Subtotal:</span>
              <span className="font-medium text-[#0F172A]">{formatINR(sale.subtotal)}</span>
            </div>

            {sale.discount > 0 && (
              <div className="flex justify-between text-[#16A34A]">
                <span>Discount:</span>
                <span className="font-semibold">-{formatINR(sale.discount)}</span>
              </div>
            )}

            {sale.tax > 0 && (
              <>
                {sale.taxType === "cgst_sgst" ? (
                  <>
                    <div className="flex justify-between text-[#475569]">
                      <span>CGST @ {Number(((sale.taxRate || 5) / 2).toFixed(2))}%:</span>
                      <span className="font-medium text-[#0F172A]">+{formatINR(sale.cgst ?? sale.tax / 2)}</span>
                    </div>
                    <div className="flex justify-between text-[#475569]">
                      <span>SGST @ {Number(((sale.taxRate || 5) / 2).toFixed(2))}%:</span>
                      <span className="font-medium text-[#0F172A]">+{formatINR(sale.sgst ?? sale.tax - (sale.cgst ?? sale.tax / 2))}</span>
                    </div>
                  </>
                ) : sale.taxType === "igst" ? (
                  <div className="flex justify-between text-[#475569]">
                    <span>IGST @ {Number((sale.taxRate || 5).toFixed(2))}%:</span>
                    <span className="font-medium text-[#0F172A]">+{formatINR(sale.tax)}</span>
                  </div>
                ) : (
                  <div className="flex justify-between text-[#475569]">
                    <span>Tax (GST):</span>
                    <span className="font-medium text-[#0F172A]">+{formatINR(sale.tax)}</span>
                  </div>
                )}
              </>
            )}

            <div className="flex justify-between text-sm font-bold text-[#0F172A] pt-2 border-t border-[#E2E8F0] tabular-nums">
              <span>TOTAL AMOUNT:</span>
              <span className="text-base text-[#0F172A]">{formatINR(sale.totalAmount)}</span>
            </div>
          </div>

          <div className="text-center pt-4 border-t border-dashed border-[#E2E8F0] text-xs text-[#475569] space-y-0.5">
            <p>Thank you for shopping with us!</p>
            <p className="text-[10px] font-semibold tracking-wider text-[#475569] pt-1">SELLORA</p>
          </div>
        </div>

        {/* Bottom Actions (Hidden in Print) */}
        <div className="print:hidden p-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer strokeWidth={1.5} className="w-3.5 h-3.5" />
              <span>Print</span>
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownloadTextInvoice}>
              <Download strokeWidth={1.5} className="w-3.5 h-3.5" />
              <span>Download</span>
            </Button>
            {Boolean(sale.customerPhone) && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleWhatsAppShare}
                className="min-h-[44px] border-[#BBF7D0] bg-[#DCFCE7]/50 text-[#15803D] hover:bg-[#DCFCE7]"
              >
                <MessageCircle strokeWidth={1.5} className="w-3.5 h-3.5" />
                <span>Send bill on WhatsApp</span>
              </Button>
            )}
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
