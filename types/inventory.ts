export type StockHealthStatus = 'healthy' | 'low_stock' | 'out_of_stock' | 'overstocked';

export interface ProductBatch {
  id: string;
  batchNumber: string;
  expiryDate?: string; // YYYY-MM-DD
  quantity: number;
  costPrice?: number;
  receivedAt: string;
}

export interface Product {
  id: string;
  shopId: string;
  name: string;
  sku: string;
  categoryId: string;
  categoryName?: string;
  sellingPrice: number;
  costPrice: number;
  openingStock: number;
  currentStock: number;
  minStock: number; // Minimum stock threshold before alert
  supplierId?: string;
  supplierName?: string;
  supplierLeadTime: number; // in days
  minOrderQuantity: number; // MOQ
  unit: string; // e.g. "Pcs", "Kg", "Bags", "Bottles", "Pks", "L"
  batchNumber?: string;
  expiryDate?: string; // Nearest active batch expiry YYYY-MM-DD
  batches?: ProductBatch[];
  imageUrl?: string;
  sourceUrl?: string;
  status: StockHealthStatus;
  createdAt: string;
  updatedAt: string;
}

export type ProductInput = Omit<
  Product,
  'id' | 'shopId' | 'status' | 'createdAt' | 'updatedAt' | 'categoryName' | 'supplierName'
>;

export interface Category {
  id: string;
  shopId: string;
  name: string;
  description?: string;
  productCount?: number;
  createdAt?: string;
}

export type CategoryInput = {
  name: string;
  description?: string;
};

export interface Supplier {
  id: string;
  shopId: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  leadTime: number; // in days
  minOrderQuantity: number; // MOQ
  notes?: string;
  productCount?: number;
  createdAt?: string;
}

export type SupplierInput = {
  name: string;
  phone: string;
  email: string;
  address: string;
  leadTime: number;
  minOrderQuantity: number;
  notes?: string;
};

export type MovementType =
  | 'RESTOCK'
  | 'MANUAL_ADJUSTMENT'
  | 'SALE'
  | 'RETURN'
  | 'DAILY_SUMMARY_SALE'
  | 'DAILY_SUMMARY_ADJUSTMENT';

export interface InventoryMovement {
  id: string;
  shopId: string;
  productId: string;
  productName: string;
  sku: string;
  movementType: MovementType;
  quantityChange: number; // positive for restock/return, negative for sale
  stockBefore: number;
  stockAfter: number;
  supplierId?: string;
  supplierName?: string;
  costPerUnit?: number;
  batchNumber?: string;
  expiryDate?: string;
  notes?: string;
  date: string;
  createdAt: string;
}

export interface RestockInput {
  productId: string;
  quantity: number;
  supplierId?: string;
  date: string;
  purchaseCost?: number;
  batchNumber?: string;
  expiryDate?: string;
  notes?: string;
}

export interface ManualAdjustmentInput {
  productId: string;
  newStock: number;
  reason: string;
  date: string;
  notes?: string;
}

export interface StockAlert {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  currentStock: number;
  threshold: number;
  type: 'critical_out' | 'low_stock' | 'overstocked' | 'slow_moving';
  severity: 'critical' | 'warning' | 'info';
  createdAt: string;
}

export interface PurchaseOrderItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  unit: string;
  quantity: number;
  unitCost: number; // GST-inclusive purchase cost per unit
  subtotal: number;
  batchNumber?: string;
  expiryDate?: string;
}

export type PurchasePaymentStatus = 'paid' | 'partial' | 'unpaid';

export interface PurchaseOrder {
  id: string;
  shopId: string;
  purchaseNumber: string;
  supplierBillNumber?: string;
  supplierId?: string;
  supplierName: string;
  purchaseDate: string; // YYYY-MM-DD
  items: PurchaseOrderItem[];
  totalAmount: number;
  paidAmount: number;
  balanceDue: number;
  paymentStatus: PurchasePaymentStatus;
  paymentMethod?: 'cash' | 'upi' | 'bank_transfer' | 'credit';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePurchaseInput {
  supplierId?: string;
  supplierName: string;
  supplierBillNumber?: string;
  purchaseDate: string;
  items: Array<{
    productId: string;
    quantity: number;
    unitCost: number;
    batchNumber?: string;
    expiryDate?: string;
  }>;
  paidAmount: number;
  paymentMethod?: 'cash' | 'upi' | 'bank_transfer' | 'credit';
  notes?: string;
}
