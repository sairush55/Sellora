import {
  Sale,
  SaleItem,
  Payment,
  ProcessSaleInput,
  SaleType,
  PaymentMethod,
} from "@/types/sales";
import { productService } from "./productService";
import { inventoryMovementService } from "./inventoryMovementService";
import { udharService } from "./udharService";
import { customerService } from "./customerService";
import { CustomerWithBalance } from "@/types/customer";
import { isValidCustomerName, normalizeIndianPhone } from "@/lib/phone";
import { tenantGuard } from "@/lib/tenantGuard";
import { notifyDataRefresh } from "@/hooks/useDataRefresh";
import { isDemoShop } from "./shopService";

const SALES_STORAGE_PREFIX = "sellora_sales_";

export const salesService = {
  getSales(
    shopId: string,
    options?: {
      search?: string;
      paymentMethod?: string;
      saleType?: string;
      startDate?: string;
      endDate?: string;
    }
  ): Sale[] {
    if (typeof window === "undefined") return [];
    const key = `${SALES_STORAGE_PREFIX}${shopId}`;
    const stored = localStorage.getItem(key);

    let sales: Sale[] = [];
    if (stored) {
      try {
        sales = JSON.parse(stored);
      } catch {
        sales = [];
      }
    }
    
    // Only seed demo sales for dedicated demo tenants.
    // Real merchant accounts must start with zero sales history.
    if ((!sales || sales.length <= 2) && isDemoShop(shopId)) {
      sales = this.seedDefaultSales(shopId);
      this.saveSales(shopId, sales);
    }

    // Filters
    if (options?.search) {
      const q = options.search.toLowerCase().trim();
      sales = sales.filter(
        (s) =>
          s.invoiceNumber.toLowerCase().includes(q) ||
          (s.customerName && s.customerName.toLowerCase().includes(q)) ||
          s.items.some((i) => i.productName.toLowerCase().includes(q))
      );
    }

    if (options?.paymentMethod && options.paymentMethod !== "all") {
      sales = sales.filter((s) => s.paymentMethod === options.paymentMethod);
    }

    if (options?.saleType && options.saleType !== "all") {
      sales = sales.filter((s) => s.saleType === options.saleType);
    }

    return sales.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  getSaleById(shopId: string, id: string): Sale | null {
    const sales = this.getSales(shopId);
    return sales.find((s) => s.id === id) || null;
  },

  /**
   * ATOMIC TRANSACTION: Complete POS Sale
   * 1. Validate cart
   * 2. Validate stock
   * 3. Generate invoice
   * 4. Save sale
   * 5. Save sale items
   * 6. Save payment
   * 7. Reduce inventory
   * 8. Create inventory movement
   * Rollback if anything fails!
   */
  processPOSSale(
    shopId: string,
    input: ProcessSaleInput
  ): {
    sale: Sale | null;
    error?: string;
    customerCreated?: boolean;
    createdCustomer?: CustomerWithBalance;
  } {
    let safeShopId: string;
    try {
      safeShopId = tenantGuard.assertTenantAccess(shopId);
    } catch (err) {
      return { sale: null, error: err instanceof Error ? err.message : "Invalid shop tenant." };
    }

    // 1. Validate Cart
    if (!input.cartItems || input.cartItems.length === 0) {
      return { sale: null, error: "Cart is empty. Add at least one item." };
    }

    for (const item of input.cartItems) {
      if (!item.quantity || item.quantity <= 0) {
        return {
          sale: null,
          error: `Invalid quantity for product "${item.product.name}"`,
        };
      }
    }

    // 1b. Enforce Customer & Phone Validation on Backend
    const rawName = (input.customerName || "").trim();
    const rawPhone = (input.customerPhone || "").trim();
    const isCreditSale = input.paymentMethod === "credit";

    let resolvedCustomerId: string | undefined = input.customerId;
    let resolvedCustomerName = "Walk-in";
    let resolvedCustomerPhone: string | undefined = undefined;
    let shouldPersistCustomerAccount = false;

    if (rawPhone.length > 0 || isCreditSale) {
      const normPhone = normalizeIndianPhone(rawPhone);
      if (!normPhone.isValid) {
        return {
          sale: null,
          error: isCreditSale
            ? normPhone.error || "Select or add a customer with a valid 10-digit mobile number for Udhar."
            : normPhone.error || "Enter a valid 10-digit Indian mobile number.",
        };
      }
      resolvedCustomerPhone = normPhone.digits;

      const existingCust = customerService.findByPhone(safeShopId, resolvedCustomerPhone);
      if (existingCust) {
        // Locked saved customer name: never mutate existing customer name during billing
        resolvedCustomerId = existingCust.id;
        resolvedCustomerName = existingCust.name;
      } else if (isCreditSale) {
        if (!isValidCustomerName(rawName)) {
          return {
            sale: null,
            error: "Customer name (at least 2 characters) is required to create an Udhar account.",
          };
        }
        resolvedCustomerName = rawName;
        shouldPersistCustomerAccount = true;
      } else if (rawName.length > 0) {
        if (!isValidCustomerName(rawName)) {
          return {
            sale: null,
            error: "Customer name must be at least 2 characters.",
          };
        }
        resolvedCustomerName = rawName;
        shouldPersistCustomerAccount = true;
      } else {
        // Normal bill with phone only: attach phone for WhatsApp receipt without creating named customer record
        resolvedCustomerName = "Walk-in";
      }
    } else if (rawName.length > 0) {
      if (!isValidCustomerName(rawName)) {
        return {
          sale: null,
          error: "Customer name must be at least 2 characters.",
        };
      }
      resolvedCustomerName = rawName;
    }

    // 2. Validate Stock Availability for all items before any deduction
    const productsToUpdate: Array<{
      product: ReturnType<typeof productService.getProductById>;
      requestedQty: number;
      stockBefore: number;
      stockAfter: number;
    }> = [];

    for (const item of input.cartItems) {
      const liveProduct = productService.getProductById(shopId, item.product.id);
      if (!liveProduct) {
        return {
          sale: null,
          error: `Product "${item.product.name}" not found in inventory.`,
        };
      }

      if (liveProduct.currentStock < item.quantity) {
        return {
          sale: null,
          error: `Insufficient stock for "${liveProduct.name}". Available: ${liveProduct.currentStock}, Requested: ${item.quantity}`,
        };
      }

      productsToUpdate.push({
        product: liveProduct,
        requestedQty: item.quantity,
        stockBefore: liveProduct.currentStock,
        stockAfter: liveProduct.currentStock - item.quantity,
      });
    }

    // 3. Generate Sequential Invoice Number
    const invoiceNumber = this.generateInvoiceNumber(shopId);
    const now = new Date().toISOString();
    const today = now.split("T")[0];
    const saleId = `sale-${shopId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    // Calculate totals
    const subtotal = input.cartItems.reduce((sum, item) => sum + item.subtotal, 0);
    const discount = Math.max(0, Number(input.discount) || 0);

    // Optional GST
    const applyGst = Boolean(input.applyGst);
    let taxAmount = 0;
    let taxRate = 0;
    let taxType: "cgst_sgst" | "igst" | undefined = undefined;
    let cgst = 0;
    let sgst = 0;
    let igst = 0;

    if (applyGst) {
      taxRate = Number(input.taxRate) || 5;
      taxType = input.taxType || "cgst_sgst";
      taxAmount =
        input.tax !== undefined
          ? Math.max(0, Math.round((Number(input.tax) || 0) * 100) / 100)
          : Math.round(((subtotal - discount) * (taxRate / 100)) * 100) / 100;

      if (taxType === "cgst_sgst") {
        cgst = Math.round((taxAmount / 2) * 100) / 100;
        sgst = Math.round((taxAmount - cgst) * 100) / 100;
      } else {
        igst = taxAmount;
      }
    }

    const totalAmount = Math.max(0, Math.round((subtotal - discount + taxAmount) * 100) / 100);

    // 3b. Validate Split Payment (Cash + UPI) & Credit (Udhar)
    let paymentSplit = input.paymentSplit;
    let paidAmount = totalAmount;
    let creditAmount = 0;

    if (input.paymentMethod === "split") {
      const cashPart = Math.round((Number(input.paymentSplit?.cash) || 0) * 100) / 100;
      const upiPart = Math.round((Number(input.paymentSplit?.upi) || 0) * 100) / 100;
      if (cashPart < 0 || upiPart < 0) {
        return { sale: null, error: "Cash and UPI split amounts cannot be negative." };
      }
      if (Math.abs(cashPart + upiPart - totalAmount) > 0.01) {
        return {
          sale: null,
          error: `Split payment Cash + UPI (₹${(cashPart + upiPart).toFixed(2)}) must equal bill total (₹${totalAmount.toFixed(2)}).`,
        };
      }
      paymentSplit = { cash: cashPart, upi: upiPart };
    } else if (input.paymentMethod === "credit") {
      if (!resolvedCustomerPhone || !isValidCustomerName(resolvedCustomerName)) {
        return {
          sale: null,
          error: "A customer with a valid 10-digit mobile number and name is required for Udhar billing.",
        };
      }
      const upfrontPaid = Math.min(
        totalAmount,
        Math.max(0, Math.round((Number(input.paidAmount) || 0) * 100) / 100)
      );
      paidAmount = upfrontPaid;
      creditAmount = Math.round((totalAmount - upfrontPaid) * 100) / 100;
      if (creditAmount <= 0) {
        return {
          sale: null,
          error: "Credit amount must be greater than ₹0 for Udhar billing.",
        };
      }
    }

    // 4. Create Sale Items
    const saleItems: SaleItem[] = input.cartItems.map((item, idx) => ({
      id: `sitem-${saleId}-${idx + 1}`,
      saleId,
      productId: item.product.id,
      productName: item.product.name,
      sku: item.product.sku,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      subtotal: item.subtotal,
      costPrice: item.product.costPrice,
      createdAt: now,
    }));

    // 5. Create Payment Record
    const payment: Payment = {
      id: `pay-${saleId}`,
      saleId,
      shopId,
      paymentMethod: input.paymentMethod,
      amount: totalAmount,
      splitDetails: paymentSplit,
      paidAmount,
      creditAmount,
      status: "completed",
      createdAt: now,
    };

    // 6. Create Sale Record
    const newSale: Sale = {
      id: saleId,
      shopId,
      invoiceNumber,
      saleType: "TRANSACTION",
      subtotal,
      discount,
      tax: taxAmount,
      taxRate: applyGst ? taxRate : 0,
      applyGst,
      taxType,
      cgst,
      sgst,
      igst,
      totalAmount,
      paymentMethod: input.paymentMethod,
      paymentSplit,
      paidAmount,
      creditAmount,
      customerId: resolvedCustomerId,
      customerName: resolvedCustomerName,
      customerPhone: resolvedCustomerPhone,
      status: "completed",
      notes: input.notes?.trim(),
      saleDate: today,
      createdAt: now,
      items: saleItems,
      payment,
    };

    // 7. Atomic Transaction Block: Snapshot state so any failure rolls back completely
    const productsSnapshot = productService.getProducts(safeShopId);
    const movementsSnapshot = inventoryMovementService.getMovements(safeShopId);
    const salesSnapshot = this.getSales(safeShopId);
    const udharSnapshot = udharService.getEntries(safeShopId);
    const customersSnapshot = customerService.getCustomers(safeShopId);

    try {
      let customerCreated = false;
      let createdCustomer: CustomerWithBalance | undefined = undefined;

      if (shouldPersistCustomerAccount && resolvedCustomerPhone) {
        const custRes = customerService.createOrGetCustomer(safeShopId, {
          name: resolvedCustomerName,
          phone: resolvedCustomerPhone,
        });
        if (!custRes.customer) {
          throw new Error(custRes.error || "Failed to save customer account.");
        }
        resolvedCustomerId = custRes.customer.id;
        resolvedCustomerName = custRes.customer.name;
        newSale.customerId = custRes.customer.id;
        newSale.customerName = custRes.customer.name;
        customerCreated = custRes.created;
        if (custRes.created) {
          createdCustomer = custRes.customer;
        }
      }

      // Atomic Inventory Deduction (FIFO batches if tracked) & Movement Creation
      const existingMovements = inventoryMovementService.getMovements(safeShopId);

      for (const update of productsToUpdate) {
        if (update.product) {
          if (update.product.batches && update.product.batches.length > 0) {
            productService.consumeStockFIFO(safeShopId, update.product.id, update.requestedQty);
          } else {
            productService.updateStock(safeShopId, update.product.id, update.stockAfter);
          }

          const movement = {
            id: `mov-${safeShopId}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            shopId: safeShopId,
            productId: update.product.id,
            productName: update.product.name,
            sku: update.product.sku,
            movementType: "SALE" as const,
            quantityChange: -update.requestedQty,
            stockBefore: update.stockBefore,
            stockAfter: update.stockAfter,
            costPerUnit: update.product.costPrice,
            notes: `POS Sale - ${invoiceNumber}`,
            date: today,
            createdAt: now,
          };

          existingMovements.unshift(movement);
        }
      }

      inventoryMovementService.saveMovements(safeShopId, existingMovements);

      // Persist Sale & Record Udhar Charge in same transaction scope
      const currentSales = this.getSales(safeShopId);
      currentSales.unshift(newSale);
      this.saveSales(safeShopId, currentSales);

      if (creditAmount > 0) {
        const udharRes = udharService.recordCreditCharge(safeShopId, {
          customerName: resolvedCustomerName,
          customerPhone: resolvedCustomerPhone,
          amount: creditAmount,
          saleId: newSale.id,
          invoiceNumber: newSale.invoiceNumber,
          date: today,
        });
        if (!udharRes.entry) {
          throw new Error(udharRes.error || "Failed to update Udhar balance.");
        }
      }

      if (resolvedCustomerPhone && !customerCreated) {
        customerService.touchCustomerBilled(safeShopId, resolvedCustomerPhone);
      }

      notifyDataRefresh("sale", { saleId: newSale.id, invoiceNumber: newSale.invoiceNumber });

      return { sale: newSale, customerCreated, createdCustomer };
    } catch (err) {
      // Roll back all mutations on error
      productService.saveProducts(safeShopId, productsSnapshot);
      inventoryMovementService.saveMovements(safeShopId, movementsSnapshot);
      this.saveSales(safeShopId, salesSnapshot);
      udharService.saveEntries(safeShopId, udharSnapshot);
      customerService.saveCustomers(safeShopId, customersSnapshot);

      return {
        sale: null,
        error: err instanceof Error ? err.message : "Transaction rolled back due to an unexpected error.",
      };
    }
  },

  refundSale(
    shopId: string,
    saleId: string,
    reason?: string
  ): { sale: Sale | null; error?: string } {
    const allSales = this.getSales(shopId);
    const index = allSales.findIndex((s) => s.id === saleId);
    if (index === -1) {
      return { sale: null, error: "Invoice not found in this shop." };
    }

    const target = allSales[index];
    if (target.status === "refunded") {
      return { sale: null, error: `Invoice ${target.invoiceNumber} is already refunded.` };
    }
    if (target.status === "cancelled") {
      return { sale: null, error: `Cancelled invoice ${target.invoiceNumber} cannot be refunded.` };
    }

    const now = new Date().toISOString();
    const today = now.split("T")[0];
    const cleanReason = reason?.trim() || "Customer return / refund";

    // Restore stock for each item & record RETURN movements
    const existingMovements = inventoryMovementService.getMovements(shopId);
    for (const item of target.items) {
      const prod = productService.getProductById(shopId, item.productId);
      if (prod && item.quantity > 0) {
        const stockBefore = prod.currentStock;
        const stockAfter = stockBefore + item.quantity;
        productService.restoreStock(shopId, prod.id, item.quantity);

        existingMovements.unshift({
          id: `mov-ret-${shopId}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          shopId,
          productId: prod.id,
          productName: prod.name,
          sku: prod.sku,
          movementType: "RETURN",
          quantityChange: item.quantity,
          stockBefore,
          stockAfter,
          costPerUnit: item.costPrice ?? prod.costPrice,
          notes: `Refund ${target.invoiceNumber}: ${cleanReason}`,
          date: today,
          createdAt: now,
        });
      }
    }
    inventoryMovementService.saveMovements(shopId, existingMovements);

    const updatedSale: Sale = {
      ...target,
      status: "refunded",
      refundedAt: now,
      refundReason: cleanReason,
      payment: target.payment
        ? { ...target.payment, status: "refunded" }
        : undefined,
    };

    allSales[index] = updatedSale;
    this.saveSales(shopId, allSales);

    if ((target.creditAmount || 0) > 0 || target.paymentMethod === "credit") {
      udharService.reverseCreditBySaleId(shopId, target.id, cleanReason);
    }

    notifyDataRefresh("sale", { saleId: updatedSale.id, refunded: true });
    return { sale: updatedSale };
  },

  generateInvoiceNumber(shopId: string): string {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const datePrefix = `${yyyy}${mm}${dd}`;

    const existingSales = this.getSales(shopId);
    const todaySales = existingSales.filter((s) => s.saleDate === `${yyyy}-${mm}-${dd}`);
    const seq = String(todaySales.length + 1).padStart(3, "0");

    return `INV-${datePrefix}-${seq}`;
  },

  saveSales(shopId: string, sales: Sale[]): void {
    if (typeof window === "undefined") return;
    const key = `${SALES_STORAGE_PREFIX}${shopId}`;
    localStorage.setItem(key, JSON.stringify(sales));
  },

  seedDefaultSales(shopId: string): Sale[] {
    const products = productService.getProducts(shopId);
    if (!products || products.length === 0) return [];

    const paymentMethods: PaymentMethod[] = ["upi", "cash", "card", "upi", "cash"];
    const customerPool = [
      "Walk-in Customer",
      "Ramesh Sharma",
      "Priya Verma",
      "Suresh K.",
      "Ananya Iyer",
      "Vikram Malhotra",
      "Sunita Patil",
      "Deepak Rao",
      "Kavita Mehta",
      "Walk-in Customer",
    ];

    const seededSales: Sale[] = [];
    const now = new Date();

    // Generate 90 days of realistic sales data (from 89 days ago up to today)
    for (let dayOffset = 89; dayOffset >= 0; dayOffset--) {
      const targetDate = new Date(now.getTime() - dayOffset * 86400000);
      const yyyy = targetDate.getFullYear();
      const mm = String(targetDate.getMonth() + 1).padStart(2, "0");
      const dd = String(targetDate.getDate()).padStart(2, "0");
      const dateStr = `${yyyy}-${mm}-${dd}`;

      // 2 to 4 sales per day, with weekends having more
      const dayOfWeek = targetDate.getDay();
      const numBills = (dayOfWeek === 0 || dayOfWeek === 6) ? 4 : (dayOffset % 3 === 0 ? 3 : 2);

      // Distribute sales across typical store hours (09:00 to 21:00)
      const hoursMap = [9, 12, 16, 20];

      for (let b = 0; b < numBills; b++) {
        const hour = hoursMap[b % hoursMap.length] + ((dayOffset + b) % 2);
        const minute = (15 * b + (dayOffset * 7)) % 60;
        const billTime = new Date(targetDate);
        billTime.setHours(hour, minute, 0, 0);

        // If today and billTime is in future, clamp to past
        if (dayOffset === 0 && billTime.getTime() > now.getTime()) {
          billTime.setTime(now.getTime() - (b + 1) * 30 * 60000);
        }

        const isoTimestamp = billTime.toISOString();
        const seq = String(b + 1).padStart(3, "0");
        const invoiceNumber = `INV-${yyyy}${mm}${dd}-${seq}`;
        const saleId = `sale-${shopId}-hist-${yyyy}${mm}${dd}-${b + 1}`;

        // Pick 1 to 3 items
        const numItems = ((dayOffset + b) % 3) + 1;
        const selectedItems: SaleItem[] = [];
        let subtotal = 0;

        for (let i = 0; i < numItems; i++) {
          const prodIndex = (dayOffset * 3 + b * 2 + i) % products.length;
          const prod = products[prodIndex];
          const qty = ((dayOffset + i) % 3) + 1;
          const itemSubtotal = prod.sellingPrice * qty;
          subtotal += itemSubtotal;

          selectedItems.push({
            id: `sitem-${saleId}-${i + 1}`,
            saleId,
            productId: prod.id,
            productName: prod.name,
            sku: prod.sku,
            quantity: qty,
            unitPrice: prod.sellingPrice,
            subtotal: itemSubtotal,
            costPrice: prod.costPrice,
            createdAt: isoTimestamp,
          });
        }

        const discount = (dayOffset % 5 === 0 && subtotal > 500) ? 25 : 0;
        const taxRate = 5; // 5% GST
        const tax = Math.round(((subtotal - discount) * taxRate) / 100);
        const totalAmount = Math.max(0, subtotal - discount + tax);
        const method = paymentMethods[(dayOffset + b) % paymentMethods.length];
        const customer = customerPool[(dayOffset + b) % customerPool.length];

        const payment: Payment = {
          id: `pay-${saleId}`,
          saleId,
          shopId,
          paymentMethod: method,
          amount: totalAmount,
          status: "completed",
          createdAt: isoTimestamp,
        };

        seededSales.push({
          id: saleId,
          shopId,
          invoiceNumber,
          saleType: "TRANSACTION",
          subtotal,
          discount,
          tax,
          totalAmount,
          paymentMethod: method,
          customerName: customer,
          status: "completed",
          saleDate: dateStr,
          createdAt: isoTimestamp,
          items: selectedItems,
          payment,
        });
      }
    }

    return seededSales;
  },
};
