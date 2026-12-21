import { CreateCustomerInput, Customer, CustomerWithBalance } from "@/types/customer";
import { getPhoneSearchDigits, isValidCustomerName, normalizeIndianPhone } from "@/lib/phone";
import { tenantGuard } from "@/lib/tenantGuard";
import { udharService } from "./udharService";
import { notifyDataRefresh } from "@/hooks/useDataRefresh";

const CUSTOMERS_STORAGE_PREFIX = "sellora_customers_";

export const customerService = {
  getCustomers(shopId: string): Customer[] {
    if (typeof window === "undefined") return [];
    const safeShopId = tenantGuard.assertTenantAccess(shopId);
    const key = `${CUSTOMERS_STORAGE_PREFIX}${safeShopId}`;
    const stored = localStorage.getItem(key);

    let list: Customer[] = [];
    if (stored) {
      try {
        list = JSON.parse(stored) as Customer[];
      } catch {
        list = [];
      }
    }

    // Backfill any existing Udhar customer accounts with valid 10-digit phones on first read
    const byPhone = new Map<string, Customer>();
    for (const c of list) {
      const norm = normalizeIndianPhone(c.phone);
      if (norm.isValid && !byPhone.has(norm.digits)) {
        byPhone.set(norm.digits, { ...c, phone: norm.digits });
      }
    }

    let changed = list.length !== byPhone.size;
    const udharSummaries = udharService.getCustomerSummaries(safeShopId);
    for (const u of udharSummaries) {
      const norm = normalizeIndianPhone(u.customerPhone);
      if (norm.isValid && !byPhone.has(norm.digits) && isValidCustomerName(u.customerName)) {
        const now = u.lastActivityAt || new Date().toISOString();
        byPhone.set(norm.digits, {
          id: `cust-${safeShopId}-${norm.digits}`,
          shopId: safeShopId,
          name: u.customerName.trim(),
          phone: norm.digits,
          createdAt: now,
          updatedAt: now,
          lastBilledAt: u.lastActivityAt,
        });
        changed = true;
      }
    }

    const normalizedList = Array.from(byPhone.values());
    if (changed) {
      this.saveCustomers(safeShopId, normalizedList);
    }

    return normalizedList;
  },

  saveCustomers(shopId: string, customers: Customer[]): void {
    if (typeof window === "undefined") return;
    const safeShopId = tenantGuard.assertTenantAccess(shopId);
    const key = `${CUSTOMERS_STORAGE_PREFIX}${safeShopId}`;
    localStorage.setItem(key, JSON.stringify(customers));
  },

  getCustomersWithBalance(shopId: string): CustomerWithBalance[] {
    const safeShopId = tenantGuard.assertTenantAccess(shopId);
    const customers = this.getCustomers(safeShopId);
    const summaries = udharService.getCustomerSummaries(safeShopId);
    const balMap = new Map<string, number>();
    for (const s of summaries) {
      balMap.set(s.customerKey, s.outstandingBalance);
    }

    return customers.map((c) => ({
      ...c,
      pendingBalance: balMap.get(`ph:${c.phone}`) ?? 0,
    }));
  },

  findByPhone(shopId: string, rawPhone: string): CustomerWithBalance | null {
    const safeShopId = tenantGuard.assertTenantAccess(shopId);
    const norm = normalizeIndianPhone(rawPhone);
    if (!norm.isValid) return null;
    return this.getCustomersWithBalance(safeShopId).find((c) => c.phone === norm.digits) || null;
  },

  searchCustomers(shopId: string, rawQuery: string): CustomerWithBalance[] {
    const safeShopId = tenantGuard.assertTenantAccess(shopId);
    const all = this.getCustomersWithBalance(safeShopId);
    const qText = rawQuery.trim().toLowerCase();
    const qDigits = getPhoneSearchDigits(rawQuery);

    if (!qText && !qDigits) {
      return this.getRecentCustomers(safeShopId, 5);
    }

    return all
      .filter((c) => {
        const nameMatch = qText ? c.name.toLowerCase().includes(qText) : false;
        const phoneMatch = qDigits ? c.phone.includes(qDigits) : false;
        return nameMatch || phoneMatch;
      })
      .sort((a, b) => {
        const aExact = qDigits && a.phone === qDigits ? 1 : 0;
        const bExact = qDigits && b.phone === qDigits ? 1 : 0;
        if (aExact !== bExact) return bExact - aExact;
        return (
          new Date(b.lastBilledAt || b.updatedAt).getTime() -
          new Date(a.lastBilledAt || a.updatedAt).getTime()
        );
      })
      .slice(0, 8);
  },

  getRecentCustomers(shopId: string, limit = 5): CustomerWithBalance[] {
    const safeShopId = tenantGuard.assertTenantAccess(shopId);
    return this.getCustomersWithBalance(safeShopId)
      .sort(
        (a, b) =>
          new Date(b.lastBilledAt || b.updatedAt).getTime() -
          new Date(a.lastBilledAt || a.updatedAt).getTime()
      )
      .slice(0, limit);
  },

  /**
   * Creates a unique customer per (shopId, normalized 10-digit phone).
   * Never creates duplicate phone records and never alters an existing customer's name during billing.
   */
  createOrGetCustomer(
    shopId: string,
    input: CreateCustomerInput
  ): { customer: CustomerWithBalance | null; created: boolean; error?: string } {
    const safeShopId = tenantGuard.assertTenantAccess(shopId);
    const normPhone = normalizeIndianPhone(input.phone);
    if (!normPhone.isValid) {
      return {
        customer: null,
        created: false,
        error: normPhone.error || "Invalid 10-digit Indian mobile number.",
      };
    }

    const customers = this.getCustomers(safeShopId);
    const existing = customers.find((c) => c.phone === normPhone.digits);
    if (existing) {
      const bal = udharService.getCustomerPendingBalance(safeShopId, existing.phone);
      return {
        customer: { ...existing, pendingBalance: bal },
        created: false,
      };
    }

    const cleanName = (input.name || "").trim();
    if (!isValidCustomerName(cleanName)) {
      return {
        customer: null,
        created: false,
        error: "Customer name must be at least 2 characters.",
      };
    }

    const now = new Date().toISOString();
    const created: Customer = {
      id: `cust-${safeShopId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      shopId: safeShopId,
      name: cleanName,
      phone: normPhone.digits,
      createdAt: now,
      updatedAt: now,
      lastBilledAt: now,
    };

    customers.unshift(created);
    this.saveCustomers(safeShopId, customers);
    notifyDataRefresh("customer", { customerId: created.id });

    return {
      customer: { ...created, pendingBalance: 0 },
      created: true,
    };
  },

  touchCustomerBilled(shopId: string, phone: string): void {
    const safeShopId = tenantGuard.assertTenantAccess(shopId);
    const norm = normalizeIndianPhone(phone);
    if (!norm.isValid) return;

    const customers = this.getCustomers(safeShopId);
    const idx = customers.findIndex((c) => c.phone === norm.digits);
    if (idx !== -1) {
      const now = new Date().toISOString();
      customers[idx] = { ...customers[idx], lastBilledAt: now, updatedAt: now };
      this.saveCustomers(safeShopId, customers);
    }
  },

  /**
   * Name editing is allowed strictly from the Customers / Udhar management page, not from POS billing.
   */
  updateCustomerName(
    shopId: string,
    phone: string,
    newName: string
  ): { customer: CustomerWithBalance | null; error?: string } {
    const safeShopId = tenantGuard.assertTenantAccess(shopId);
    const cleanName = newName.trim();
    if (!isValidCustomerName(cleanName)) {
      return { customer: null, error: "Customer name must be at least 2 characters." };
    }

    const norm = normalizeIndianPhone(phone);
    if (!norm.isValid) {
      return { customer: null, error: norm.error || "Invalid mobile number." };
    }

    const customers = this.getCustomers(safeShopId);
    const idx = customers.findIndex((c) => c.phone === norm.digits);
    const now = new Date().toISOString();

    if (idx === -1) {
      const created: Customer = {
        id: `cust-${safeShopId}-${norm.digits}`,
        shopId: safeShopId,
        name: cleanName,
        phone: norm.digits,
        createdAt: now,
        updatedAt: now,
      };
      customers.unshift(created);
      this.saveCustomers(safeShopId, customers);
      udharService.renameCustomer(safeShopId, `ph:${norm.digits}`, cleanName);
      notifyDataRefresh("customer", { customerId: created.id });
      return {
        customer: {
          ...created,
          pendingBalance: udharService.getCustomerPendingBalance(safeShopId, norm.digits),
        },
      };
    }

    customers[idx] = {
      ...customers[idx],
      name: cleanName,
      updatedAt: now,
    };
    this.saveCustomers(safeShopId, customers);
    udharService.renameCustomer(safeShopId, `ph:${norm.digits}`, cleanName);
    notifyDataRefresh("customer", { customerId: customers[idx].id });

    return {
      customer: {
        ...customers[idx],
        pendingBalance: udharService.getCustomerPendingBalance(safeShopId, norm.digits),
      },
    };
  },
};
