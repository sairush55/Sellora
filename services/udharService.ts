import { UdharCustomerSummary, UdharLedgerEntry } from "@/types/udhar";
import { notifyDataRefresh } from "@/hooks/useDataRefresh";
import { normalizeIndianPhone, stripIndianPhonePrefixes } from "@/lib/phone";
import { tenantGuard } from "@/lib/tenantGuard";

const UDHAR_STORAGE_PREFIX = "sellora_udhar_";

export function normalizeCustomerKey(name?: string, phone?: string): string {
  const norm = normalizeIndianPhone(phone);
  if (norm.isValid) return `ph:${norm.digits}`;

  const stripped = stripIndianPhonePrefixes(phone);
  if (stripped.length >= 6) return `ph:${stripped}`;
  return `nm:${(name || "walk-in customer").trim().toLowerCase()}`;
}

export const udharService = {
  getEntries(shopId: string): UdharLedgerEntry[] {
    if (typeof window === "undefined") return [];
    const safeShopId = tenantGuard.assertTenantAccess(shopId);
    const key = `${UDHAR_STORAGE_PREFIX}${safeShopId}`;
    const stored = localStorage.getItem(key);
    if (!stored) return [];
    try {
      const parsed = JSON.parse(stored) as UdharLedgerEntry[];
      return parsed
        .map((entry) => {
          // Ensure historical entries entered with +91 / 0 normalize cleanly to ph:<10digits>
          if (entry.customerPhone) {
            const norm = normalizeIndianPhone(entry.customerPhone);
            if (norm.isValid) {
              return {
                ...entry,
                customerPhone: norm.digits,
                customerKey: `ph:${norm.digits}`,
              };
            }
          }
          return entry;
        })
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch {
      return [];
    }
  },

  saveEntries(shopId: string, entries: UdharLedgerEntry[]): void {
    if (typeof window === "undefined") return;
    const safeShopId = tenantGuard.assertTenantAccess(shopId);
    const key = `${UDHAR_STORAGE_PREFIX}${safeShopId}`;
    localStorage.setItem(key, JSON.stringify(entries));
  },

  recordCreditCharge(
    shopId: string,
    input: {
      customerName: string;
      customerPhone?: string;
      amount: number;
      saleId?: string;
      invoiceNumber?: string;
      note?: string;
      date?: string;
    }
  ): { entry: UdharLedgerEntry | null; error?: string } {
    const safeShopId = tenantGuard.assertTenantAccess(shopId);
    const cleanAmount = Math.round((Number(input.amount) || 0) * 100) / 100;
    const cleanName = input.customerName.trim();
    const normPhone = normalizeIndianPhone(input.customerPhone);

    if (cleanName.length < 2) {
      return { entry: null, error: "Customer name must be at least 2 characters for Udhar." };
    }
    if (!normPhone.isValid) {
      return { entry: null, error: normPhone.error || "Valid 10-digit mobile number required for Udhar." };
    }
    if (cleanAmount <= 0) {
      return { entry: null, error: "Credit amount must be greater than zero." };
    }

    const now = new Date().toISOString();
    const entry: UdharLedgerEntry = {
      id: `udh-${safeShopId}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      shopId: safeShopId,
      customerKey: `ph:${normPhone.digits}`,
      customerName: cleanName,
      customerPhone: normPhone.digits,
      entryType: "CHARGE",
      amount: cleanAmount,
      saleId: input.saleId,
      invoiceNumber: input.invoiceNumber,
      note: input.note?.trim() || (input.invoiceNumber ? `Credit Bill ${input.invoiceNumber}` : "Credit Sale"),
      date: input.date || now.split("T")[0],
      createdAt: now,
    };

    const existing = this.getEntries(safeShopId);
    existing.unshift(entry);
    this.saveEntries(safeShopId, existing);
    notifyDataRefresh("udhar", { entryId: entry.id });
    return { entry };
  },

  recordRepayment(
    shopId: string,
    input: {
      customerKey?: string;
      customerName: string;
      customerPhone?: string;
      amount: number;
      paymentMethod: "cash" | "upi" | "card" | "other";
      note?: string;
    }
  ): { entry: UdharLedgerEntry | null; error?: string } {
    const safeShopId = tenantGuard.assertTenantAccess(shopId);
    const cleanAmount = Math.round((Number(input.amount) || 0) * 100) / 100;
    if (cleanAmount <= 0) {
      return { entry: null, error: "Repayment amount must be greater than ₹0." };
    }

    const normPhone = normalizeIndianPhone(input.customerPhone);
    const cleanPhone = normPhone.isValid ? normPhone.digits : input.customerPhone?.trim();
    const key = normPhone.isValid
      ? `ph:${normPhone.digits}`
      : input.customerKey || normalizeCustomerKey(input.customerName, input.customerPhone);

    const now = new Date().toISOString();
    const entry: UdharLedgerEntry = {
      id: `udh-pay-${safeShopId}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      shopId: safeShopId,
      customerKey: key,
      customerName: input.customerName.trim() || "Customer",
      customerPhone: cleanPhone || undefined,
      entryType: "PAYMENT",
      amount: cleanAmount,
      paymentMethod: input.paymentMethod,
      note: input.note?.trim() || `Udhar payment received via ${input.paymentMethod.toUpperCase()}`,
      date: now.split("T")[0],
      createdAt: now,
    };

    const existing = this.getEntries(safeShopId);
    existing.unshift(entry);
    this.saveEntries(safeShopId, existing);
    notifyDataRefresh("udhar", { entryId: entry.id });
    return { entry };
  },

  reverseCreditBySaleId(shopId: string, saleId: string, reason?: string): void {
    const safeShopId = tenantGuard.assertTenantAccess(shopId);
    const entries = this.getEntries(safeShopId);
    const originalCharge = entries.find(
      (e) => e.saleId === saleId && e.entryType === "CHARGE"
    );
    if (!originalCharge) return;

    const alreadyReversed = entries.some(
      (e) => e.saleId === saleId && e.entryType === "REVERSAL"
    );
    if (alreadyReversed) return;

    const now = new Date().toISOString();
    entries.unshift({
      id: `udh-rev-${safeShopId}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      shopId: safeShopId,
      customerKey: originalCharge.customerKey,
      customerName: originalCharge.customerName,
      customerPhone: originalCharge.customerPhone,
      entryType: "REVERSAL",
      amount: originalCharge.amount,
      saleId,
      invoiceNumber: originalCharge.invoiceNumber,
      note: reason ? `Refund reversal: ${reason}` : `Bill ${originalCharge.invoiceNumber || saleId} refunded`,
      date: now.split("T")[0],
      createdAt: now,
    });

    this.saveEntries(safeShopId, entries);
    notifyDataRefresh("udhar", { saleId });
  },

  renameCustomer(shopId: string, customerKey: string, newName: string): boolean {
    const safeShopId = tenantGuard.assertTenantAccess(shopId);
    const cleanName = newName.trim();
    if (cleanName.length < 2) return false;

    const entries = this.getEntries(safeShopId);
    let updated = false;
    const next = entries.map((e) => {
      if (e.customerKey === customerKey) {
        updated = true;
        return { ...e, customerName: cleanName };
      }
      return e;
    });
    if (updated) {
      this.saveEntries(safeShopId, next);
      notifyDataRefresh("udhar", { customerKey });
    }
    return updated;
  },

  getCustomerSummaries(shopId: string): UdharCustomerSummary[] {
    const safeShopId = tenantGuard.assertTenantAccess(shopId);
    const entries = this.getEntries(safeShopId);
    const grouped: Record<string, UdharCustomerSummary> = {};

    for (const entry of entries) {
      if (!grouped[entry.customerKey]) {
        grouped[entry.customerKey] = {
          customerKey: entry.customerKey,
          customerName: entry.customerName,
          customerPhone: entry.customerPhone,
          totalCredit: 0,
          totalPaid: 0,
          outstandingBalance: 0,
          lastActivityAt: entry.createdAt,
          entries: [],
        };
      }

      const cust = grouped[entry.customerKey];
      if (entry.customerPhone && !cust.customerPhone) {
        cust.customerPhone = entry.customerPhone;
      }
      if (entry.entryType === "CHARGE") {
        cust.totalCredit += entry.amount;
        cust.outstandingBalance += entry.amount;
      } else if (entry.entryType === "PAYMENT") {
        cust.totalPaid += entry.amount;
        cust.outstandingBalance -= entry.amount;
      } else if (entry.entryType === "REVERSAL") {
        cust.totalCredit = Math.max(0, cust.totalCredit - entry.amount);
        cust.outstandingBalance -= entry.amount;
      }
      if (new Date(entry.createdAt).getTime() > new Date(cust.lastActivityAt).getTime()) {
        cust.lastActivityAt = entry.createdAt;
      }
      cust.entries.push(entry);
    }

    return Object.values(grouped)
      .map((c) => ({
        ...c,
        totalCredit: Math.round(c.totalCredit * 100) / 100,
        totalPaid: Math.round(c.totalPaid * 100) / 100,
        outstandingBalance: Math.max(0, Math.round(c.outstandingBalance * 100) / 100),
      }))
      .sort((a, b) => b.outstandingBalance - a.outstandingBalance);
  },

  getCustomerPendingBalance(shopId: string, phone?: string): number {
    const norm = normalizeIndianPhone(phone);
    if (!norm.isValid) return 0;
    const summary = this.getCustomerSummaries(shopId).find(
      (c) => c.customerKey === `ph:${norm.digits}`
    );
    return summary ? summary.outstandingBalance : 0;
  },

  getTotalOutstanding(shopId: string): number {
    return this.getCustomerSummaries(shopId).reduce(
      (sum, c) => sum + c.outstandingBalance,
      0
    );
  },
};
