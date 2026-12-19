import {
  CreatePurchaseInput,
  InventoryMovement,
  PurchaseOrder,
  PurchaseOrderItem,
  PurchasePaymentStatus,
} from "@/types/inventory";
import { productService } from "./productService";
import { supplierService } from "./supplierService";
import { inventoryMovementService } from "./inventoryMovementService";
import { notifyDataRefresh } from "@/hooks/useDataRefresh";

const PURCHASES_STORAGE_PREFIX = "sellora_purchases_";

function resolvePaymentStatus(total: number, paid: number): PurchasePaymentStatus {
  if (paid >= total - 0.01) return "paid";
  if (paid > 0) return "partial";
  return "unpaid";
}

export const purchaseService = {
  getPurchases(shopId: string): PurchaseOrder[] {
    if (typeof window === "undefined") return [];
    const key = `${PURCHASES_STORAGE_PREFIX}${shopId}`;
    const stored = localStorage.getItem(key);
    if (!stored) return [];
    try {
      const parsed = JSON.parse(stored) as PurchaseOrder[];
      return parsed.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch {
      return [];
    }
  },

  savePurchases(shopId: string, purchases: PurchaseOrder[]): void {
    if (typeof window === "undefined") return;
    const key = `${PURCHASES_STORAGE_PREFIX}${shopId}`;
    localStorage.setItem(key, JSON.stringify(purchases));
  },

  generatePurchaseNumber(shopId: string): string {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const existing = this.getPurchases(shopId);
    const todayCount = existing.filter((p) => p.purchaseDate === `${yyyy}-${mm}-${dd}`).length;
    return `PO-${yyyy}${mm}${dd}-${String(todayCount + 1).padStart(3, "0")}`;
  },

  createPurchase(
    shopId: string,
    input: CreatePurchaseInput
  ): { purchase: PurchaseOrder | null; error?: string } {
    if (!input.supplierName.trim()) {
      return { purchase: null, error: "Supplier name is required." };
    }
    if (!input.items || input.items.length === 0) {
      return { purchase: null, error: "Add at least one product to record a purchase." };
    }

    const now = new Date().toISOString();
    const poId = `po-${shopId}-${Date.now()}`;
    const purchaseNumber = this.generatePurchaseNumber(shopId);

    let resolvedSupplierId = input.supplierId;
    let resolvedSupplierName = input.supplierName.trim();
    if (resolvedSupplierId) {
      const sup = supplierService.getSupplierById(shopId, resolvedSupplierId);
      if (sup) resolvedSupplierName = sup.name;
    } else {
      const matched = supplierService
        .getSuppliers(shopId)
        .find((s) => s.name.toLowerCase() === resolvedSupplierName.toLowerCase());
      if (matched) {
        resolvedSupplierId = matched.id;
        resolvedSupplierName = matched.name;
      }
    }

    const poItems: PurchaseOrderItem[] = [];
    for (let idx = 0; idx < input.items.length; idx++) {
      const row = input.items[idx];
      const prod = productService.getProductById(shopId, row.productId);
      if (!prod) {
        return { purchase: null, error: `Selected product (${row.productId}) not found.` };
      }
      const qty = Math.round(Number(row.quantity) || 0);
      const unitCost = Math.max(0, Math.round((Number(row.unitCost) || 0) * 100) / 100);
      if (qty <= 0) {
        return { purchase: null, error: `Quantity for "${prod.name}" must be greater than 0.` };
      }
      const subtotal = Math.round(qty * unitCost * 100) / 100;
      poItems.push({
        id: `poi-${poId}-${idx + 1}`,
        productId: prod.id,
        productName: prod.name,
        sku: prod.sku,
        unit: prod.unit,
        quantity: qty,
        unitCost,
        subtotal,
        batchNumber: row.batchNumber?.trim() || undefined,
        expiryDate: row.expiryDate?.trim() || undefined,
      });
    }

    const totalAmount = Math.round(poItems.reduce((sum, i) => sum + i.subtotal, 0) * 100) / 100;
    const paidAmount = Math.min(
      totalAmount,
      Math.max(0, Math.round((Number(input.paidAmount) || 0) * 100) / 100)
    );
    const balanceDue = Math.max(0, Math.round((totalAmount - paidAmount) * 100) / 100);

    // Receive stock & record RESTOCK inventory movements atomically
    const existingMovements = inventoryMovementService.getMovements(shopId);
    for (const item of poItems) {
      const live = productService.getProductById(shopId, item.productId);
      if (!live) continue;
      const stockBefore = live.currentStock;
      const stockAfter = stockBefore + item.quantity;

      productService.addStockWithBatch(shopId, live.id, item.quantity, {
        batchNumber: item.batchNumber,
        expiryDate: item.expiryDate,
        costPrice: item.unitCost > 0 ? item.unitCost : live.costPrice,
      });

      const mov: InventoryMovement = {
        id: `mov-po-${shopId}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        shopId,
        productId: live.id,
        productName: live.name,
        sku: live.sku,
        movementType: "RESTOCK",
        quantityChange: item.quantity,
        stockBefore,
        stockAfter,
        supplierId: resolvedSupplierId,
        supplierName: resolvedSupplierName,
        costPerUnit: item.unitCost,
        batchNumber: item.batchNumber,
        expiryDate: item.expiryDate,
        notes: `Purchase ${purchaseNumber}${input.supplierBillNumber ? ` (${input.supplierBillNumber})` : ""}`,
        date: input.purchaseDate || now.split("T")[0],
        createdAt: now,
      };
      existingMovements.unshift(mov);
    }
    inventoryMovementService.saveMovements(shopId, existingMovements);

    const purchase: PurchaseOrder = {
      id: poId,
      shopId,
      purchaseNumber,
      supplierBillNumber: input.supplierBillNumber?.trim() || undefined,
      supplierId: resolvedSupplierId,
      supplierName: resolvedSupplierName,
      purchaseDate: input.purchaseDate || now.split("T")[0],
      items: poItems,
      totalAmount,
      paidAmount,
      balanceDue,
      paymentStatus: resolvePaymentStatus(totalAmount, paidAmount),
      paymentMethod: input.paymentMethod || (balanceDue > 0 ? "credit" : "cash"),
      notes: input.notes?.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    };

    const existing = this.getPurchases(shopId);
    existing.unshift(purchase);
    this.savePurchases(shopId, existing);
    notifyDataRefresh("restock", { purchaseId: purchase.id });
    return { purchase };
  },

  recordSupplierPayment(
    shopId: string,
    purchaseId: string,
    amount: number
  ): { purchase: PurchaseOrder | null; error?: string } {
    const purchases = this.getPurchases(shopId);
    const idx = purchases.findIndex((p) => p.id === purchaseId);
    if (idx === -1) return { purchase: null, error: "Purchase entry not found." };

    const payAmt = Math.round((Number(amount) || 0) * 100) / 100;
    if (payAmt <= 0) return { purchase: null, error: "Payment amount must be greater than ₹0." };

    const current = purchases[idx];
    const nextPaid = Math.min(current.totalAmount, Math.round((current.paidAmount + payAmt) * 100) / 100);
    const nextDue = Math.max(0, Math.round((current.totalAmount - nextPaid) * 100) / 100);

    purchases[idx] = {
      ...current,
      paidAmount: nextPaid,
      balanceDue: nextDue,
      paymentStatus: resolvePaymentStatus(current.totalAmount, nextPaid),
      updatedAt: new Date().toISOString(),
    };

    this.savePurchases(shopId, purchases);
    notifyDataRefresh("restock", { purchaseId });
    return { purchase: purchases[idx] };
  },

  getTotalSupplierPayable(shopId: string): number {
    return this.getPurchases(shopId).reduce((sum, p) => sum + p.balanceDue, 0);
  },
};
