"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useShop } from "@/hooks/useShop";
import { useDataRefresh } from "@/hooks/useDataRefresh";
import { useToast } from "@/components/ui/Toast";
import { useLanguage } from "@/hooks/useLanguage";
import { productService } from "@/services/productService";
import { categoryService } from "@/services/categoryService";
import { salesService } from "@/services/salesService";
import { Product, Category } from "@/types/inventory";
import { POSCartItem, PaymentMethod, Sale } from "@/types/sales";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ReceiptModal } from "@/components/sales/ReceiptModal";
import {
  PosCustomerSelector,
  PosCustomerSelection,
  EMPTY_WALK_IN_SELECTION,
} from "@/components/sales/PosCustomerSelector";
import { formatINR } from "@/lib/utils";
import {
  Search,
  Trash2,
  Plus,
  Minus,
  CreditCard,
  QrCode,
  Banknote,
  Wallet,
  Boxes,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Split,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";

interface CartQuantitySelectorProps {
  quantity: number;
  maxStock: number;
  productName: string;
  onUpdate: (qty: number) => void;
}

function CartQuantitySelector({
  quantity,
  maxStock,
  productName,
  onUpdate,
}: CartQuantitySelectorProps) {
  const [val, setVal] = useState<string>(String(quantity));

  useEffect(() => {
    setVal(String(quantity));
  }, [quantity]);

  const handleCommit = () => {
    const parsed = parseInt(val, 10);
    if (isNaN(parsed) || parsed < 1) {
      setVal("1");
      onUpdate(1);
    } else if (parsed > maxStock) {
      setVal(String(maxStock));
      onUpdate(maxStock);
    } else {
      setVal(String(parsed));
      onUpdate(parsed);
    }
  };

  return (
    <div className="inline-flex items-center border border-zinc-200 rounded-lg bg-zinc-50/70 p-0.5 shadow-2xs">
      <button
        type="button"
        disabled={quantity <= 1}
        onClick={() => onUpdate(Math.max(1, quantity - 1))}
        className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-zinc-200/90 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 active:bg-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed shadow-2xs transition-all"
        title={quantity <= 1 ? "Minimum quantity is 1" : "Decrease quantity"}
        aria-label="Decrease quantity"
      >
        <Minus className="w-3 h-3 stroke-[2.5]" />
      </button>

      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={val}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const digitsOnly = e.target.value.replace(/[^0-9]/g, "");
          setVal(digitsOnly);
        }}
        onBlur={handleCommit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            handleCommit();
            (e.target as HTMLInputElement).blur();
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            if (quantity < maxStock) onUpdate(quantity + 1);
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            if (quantity > 1) onUpdate(quantity - 1);
          }
        }}
        className="w-10 text-center font-mono text-xs font-bold text-zinc-900 bg-transparent focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:rounded-md transition-all py-1"
        title={`Quantity (Available: ${maxStock})`}
        aria-label={`Quantity for ${productName}`}
      />

      <button
        type="button"
        disabled={quantity >= maxStock}
        onClick={() => onUpdate(Math.min(maxStock, quantity + 1))}
        className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-zinc-200/90 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 active:bg-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed shadow-2xs transition-all"
        title={quantity >= maxStock ? `Maximum stock reached (${maxStock})` : "Increase quantity"}
        aria-label="Increase quantity"
      >
        <Plus className="w-3 h-3 stroke-[2.5]" />
      </button>
    </div>
  );
}

export default function POSBillingPage() {
  const { shop } = useShop();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const shopId = shop.id;
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (!isTyping && e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Cart state
  const [cart, setCart] = useState<POSCartItem[]>([]);
  const [mobileTab, setMobileTab] = useState<"catalog" | "cart">("catalog");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("percent");
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [applyGst, setApplyGst] = useState<boolean>(false); // GST is optional, default OFF
  const [taxPercent, setTaxPercent] = useState<number>(5); // 5% default rate when enabled
  const [taxType, setTaxType] = useState<"cgst_sgst" | "igst">("cgst_sgst");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [splitCash, setSplitCash] = useState<number>(0);
  const [creditPaidNow, setCreditPaidNow] = useState<number>(0);
  const [customerSelection, setCustomerSelection] = useState<PosCustomerSelection>(
    EMPTY_WALK_IN_SELECTION
  );
  const [isCustomerSectionOpen, setIsCustomerSectionOpen] = useState<boolean>(false);

  // Transaction processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  const loadData = useCallback(() => {
    const p = productService.getProducts(shopId);
    const c = categoryService.getCategories(shopId);
    setProducts(p);
    setCategories(c);
  }, [shopId]);

  const { refreshTick } = useDataRefresh(loadData);

  // Automatically open customer selector when Udhar is selected
  useEffect(() => {
    if (paymentMethod === "credit") {
      setIsCustomerSectionOpen(true);
    }
  }, [paymentMethod]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Filter catalog products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      const matchesCat = selectedCategory === "all" || p.categoryId === selectedCategory;
      return matchesSearch && matchesCat;
    });
  }, [products, search, selectedCategory]);

  // Cart operations
  const addToCart = (product: Product) => {
    setErrorMessage(null);

    // Stock check
    if (product.currentStock <= 0) {
      setErrorMessage(`Cannot add "${product.name}". Item is out of stock.`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.currentStock) {
          setErrorMessage(
            `Cannot add more "${product.name}". Available stock is ${product.currentStock} units.`
          );
          return prev;
        }
        return prev.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                subtotal: (item.quantity + 1) * item.unitPrice,
              }
            : item
        );
      } else {
        return [
          ...prev,
          {
            product,
            quantity: 1,
            unitPrice: product.sellingPrice,
            subtotal: product.sellingPrice,
          },
        ];
      }
    });
  };

  const updateQuantity = (productId: string, newQty: number) => {
    setErrorMessage(null);
    if (newQty <= 0) {
      removeFromCart(productId);
      return;
    }

    const targetProduct = products.find((p) => p.id === productId);
    if (targetProduct && newQty > targetProduct.currentStock) {
      setErrorMessage(
        `Insufficient stock for "${targetProduct.name}". Maximum available: ${targetProduct.currentStock} units.`
      );
      return;
    }

    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? {
              ...item,
              quantity: newQty,
              subtotal: newQty * item.unitPrice,
            }
          : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setDiscountValue(0);
    setSplitCash(0);
    setCreditPaidNow(0);
    setCustomerSelection(EMPTY_WALK_IN_SELECTION);
    setIsCustomerSectionOpen(paymentMethod === "credit");
    setErrorMessage(null);
    setMobileTab("catalog");
  };

  // Calculations
  const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const rawDiscount =
    discountType === "percent"
      ? (subtotal * (Number(discountValue) || 0)) / 100
      : Number(discountValue) || 0;
  const discount = Math.min(subtotal, Math.max(0, Math.round(rawDiscount)));
  const taxableAmount = Math.max(0, subtotal - discount);
  const tax =
    applyGst && taxPercent > 0
      ? Math.round(taxableAmount * (taxPercent / 100) * 100) / 100
      : 0;
  const grandTotal = Math.max(0, taxableAmount + tax);
  const effectiveSplitCash = Math.min(grandTotal, Math.max(0, Number(splitCash) || 0));
  const effectiveSplitUpi = Math.max(0, Math.round((grandTotal - effectiveSplitCash) * 100) / 100);
  const effectiveCreditPaid = Math.min(grandTotal, Math.max(0, Number(creditPaidNow) || 0));
  const effectiveCreditDue = Math.max(0, Math.round((grandTotal - effectiveCreditPaid) * 100) / 100);

  const isUdharBlocked = paymentMethod === "credit" && !customerSelection.isValidForUdhar;
  const isCustomerInvalidForNormal =
    paymentMethod !== "credit" && !customerSelection.isValidForNormalBill;

  // Execute Sale Transaction
  const handleCompleteSale = () => {
    setErrorMessage(null);
    if (cart.length === 0) {
      setErrorMessage("Cannot checkout with an empty cart. Add at least one item.");
      return;
    }
    if (isUdharBlocked) {
      setIsCustomerSectionOpen(true);
      setErrorMessage(
        customerSelection.validationError || "Select or add a customer for Udhar."
      );
      return;
    }
    if (isCustomerInvalidForNormal) {
      setErrorMessage(
        customerSelection.validationError || "Please enter valid customer details."
      );
      return;
    }

    setIsProcessing(true);
    const result = salesService.processPOSSale(shopId, {
      cartItems: cart,
      discount,
      tax,
      applyGst,
      taxRate: applyGst ? taxPercent : 0,
      taxType: applyGst ? taxType : undefined,
      paymentMethod,
      paymentSplit:
        paymentMethod === "split"
          ? { cash: effectiveSplitCash, upi: effectiveSplitUpi }
          : undefined,
      paidAmount: paymentMethod === "credit" ? effectiveCreditPaid : undefined,
      customerId: customerSelection.customerId,
      customerName:
        customerSelection.mode === "walk_in" ? undefined : customerSelection.name,
      customerPhone:
        customerSelection.mode === "walk_in" ? undefined : customerSelection.phone,
    });
    setIsProcessing(false);

    if (result.sale) {
      setCompletedSale(result.sale);
      setIsReceiptOpen(true);
      if (result.customerCreated && result.createdCustomer) {
        showToast(
          `New account created: ${result.createdCustomer.name} (${result.createdCustomer.phone})`,
          {
            detail: `${result.sale.invoiceNumber} • ${formatINR(result.sale.totalAmount)}`,
            variant: "success",
          }
        );
      } else {
        showToast(t.pos.toastSaved, {
          detail: `${result.sale.invoiceNumber} • ${formatINR(result.sale.totalAmount)}`,
          variant: "success",
        });
      }
      // Reload product stock & refresh customer balances
      loadData();
    } else {
      setErrorMessage(result.error || "Failed to process sale");
    }
  };

  return (
    <div className="space-y-5 pb-20 lg:pb-0">
      {/* Top Billing Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-[-0.02em]">
            {t.pos.title}
          </h1>
          <p className="text-sm text-[#475569] mt-0.5">
            {t.pos.subtitle}
          </p>
        </div>

        {cart.length > 0 && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={clearCart}
              className="text-xs text-[#B91C1C] hover:text-[#991B1B] hover:bg-[#FEE2E2]/60 border-[#FECACA]"
            >
              <Trash2 strokeWidth={1.5} className="w-3.5 h-3.5" />
              <span>{t.pos.clearCart}</span>
            </Button>
          </div>
        )}
      </div>

      {/* Error notification banner */}
      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-[#FEE2E2] border border-[#FECACA] text-xs text-[#B91C1C] font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle strokeWidth={1.5} className="w-4 h-4 text-[#DC2626] shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            aria-label="Dismiss error"
            className="min-h-[44px] min-w-[44px] -my-2 -mr-2 flex items-center justify-center text-[#B91C1C] hover:text-[#7F1D1D] font-bold text-base leading-none cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {/* Mobile View Switcher Tabs (lg:hidden) */}
      <div className="lg:hidden flex items-center bg-[#F8FAFC] p-1 rounded-2xl border border-[#E2E8F0] shadow-subtle">
        <button
          type="button"
          onClick={() => setMobileTab("catalog")}
          className={`flex-1 min-h-[44px] flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            mobileTab === "catalog"
              ? "bg-white text-[#0F172A] shadow-subtle"
              : "text-[#475569] hover:text-[#0F172A]"
          }`}
        >
          <Boxes strokeWidth={1.5} className="w-4 h-4" />
          <span>Catalog ({filteredProducts.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("cart")}
          className={`flex-1 min-h-[44px] flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer relative ${
            mobileTab === "cart"
              ? "bg-white text-[#0F172A] shadow-subtle"
              : "text-[#475569] hover:text-[#0F172A]"
          }`}
        >
          <ShoppingBag strokeWidth={1.5} className="w-4 h-4" />
          <span>Cart ({cart.reduce((s, i) => s + i.quantity, 0)})</span>
          {cart.length > 0 && (
            <span className="text-[11px] text-[#1D4ED8] bg-[#EFF6FF] px-2 py-0.5 rounded-full border border-[#BFDBFE] ml-1 font-bold tabular-nums">
              {formatINR(grandTotal)}
            </span>
          )}
        </button>
      </div>

      {/* 2-Column POS Layout (Adaptive: stacked with tabs on mobile, side-by-side on desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT / MAIN AREA: Product Search & Product Selection (7 cols) */}
        <div className={`lg:col-span-7 space-y-4 ${mobileTab === "catalog" ? "block" : "hidden lg:block"}`}>
          {/* Prominent Search Field */}
          <div className="relative">
            <Search strokeWidth={1.5} className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#475569]" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder={t.pos.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-12 pl-10 pr-14 rounded-xl border border-[#E2E8F0] bg-white text-sm font-medium text-[#0F172A] placeholder:text-[#475569] focus:outline-none focus:border-[#2563EB] shadow-subtle transition-all"
            />
            <kbd
              title="Press / to focus search"
              className="hidden sm:inline-block absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] font-medium text-[#475569]"
            >
              /
            </kbd>
          </div>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`min-h-[44px] px-4 rounded-full border whitespace-nowrap font-medium transition-all cursor-pointer ${
                selectedCategory === "all"
                  ? "bg-[#2563EB] text-white border-[#2563EB] shadow-subtle font-semibold"
                  : "bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#EFF6FF]/60 hover:text-[#0F172A]"
              }`}
            >
              All Products ({products.length})
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCategory(c.id)}
                className={`min-h-[44px] px-4 rounded-full border whitespace-nowrap font-medium transition-all cursor-pointer ${
                  selectedCategory === c.id
                    ? "bg-[#2563EB] text-white border-[#2563EB] shadow-subtle font-semibold"
                    : "bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#EFF6FF]/60 hover:text-[#0F172A]"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          {/* Product Catalog Grid */}
          {products.length === 0 ? (
            <div className="surface-card p-6">
              <EmptyState
                icon={<Boxes strokeWidth={1.5} className="w-7 h-7" />}
                title="Your catalog is empty"
                description="Add products to your inventory first, then return here to start billing."
                action={
                  <Link href="/inventory/products">
                    <Button variant="primary" size="sm">
                      <Plus strokeWidth={1.5} className="w-4 h-4" />
                      <span>Add Products</span>
                    </Button>
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
              {filteredProducts.length === 0 ? (
                <div className="col-span-full py-16 text-center text-[#475569] text-sm surface-card">
                  No products match &ldquo;{search}&rdquo;
                </div>
              ) : (
                filteredProducts.map((p) => {
                  const isOutOfStock = p.currentStock <= 0;
                  const cartItem = cart.find((i) => i.product.id === p.id);

                  return (
                    <div
                      key={p.id}
                      onClick={() => !isOutOfStock && addToCart(p)}
                      className={`relative flex flex-col justify-between p-3.5 rounded-[16px] border transition-all text-left group ${
                        isOutOfStock
                          ? "border-[#E2E8F0] opacity-60 cursor-not-allowed bg-[#F8FAFC]"
                          : cartItem
                          ? "border-[#2563EB] bg-[#EFF6FF]/50 shadow-subtle ring-1 ring-[#2563EB]/20 cursor-pointer active:scale-[0.98]"
                          : "border-[#E2E8F0] bg-white hover:border-[#2563EB]/70 hover:shadow-card cursor-pointer active:scale-[0.98]"
                      }`}
                    >
                      {/* Top Tag / Status */}
                      <div>
                        <div className="flex items-start justify-between gap-1 mb-2">
                          <span className="text-[11px] text-[#475569] truncate tabular-nums">
                            {p.sku || "NO-SKU"}
                          </span>

                          {isOutOfStock ? (
                            <span className="text-[11px] font-semibold text-[#B91C1C] bg-[#FEE2E2] px-2 py-0.5 rounded-full shrink-0">
                              Out
                            </span>
                          ) : (
                            <span
                              className={`text-[11px] font-medium px-2 py-0.5 rounded-full shrink-0 tabular-nums ${
                                p.currentStock <= p.minStock
                                  ? "text-[#9A3412] bg-[#FFEDD5]"
                                  : "text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0]"
                              }`}
                            >
                              Stock: {p.currentStock}
                            </span>
                          )}
                        </div>

                        <h4 className="text-sm font-semibold text-[#0F172A] line-clamp-2 leading-snug">
                          {p.name}
                        </h4>
                      </div>

                      {/* Bottom Row: Price & Add Action */}
                      <div className="mt-3 pt-2.5 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-bold tabular-nums ${
                            cartItem ? "text-[#2563EB]" : "text-[#0F172A]"
                          }`}
                        >
                          {formatINR(p.sellingPrice)}
                        </span>

                        {!isOutOfStock && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(p);
                            }}
                            aria-label={cartItem ? `Add one more ${p.name}` : `Add ${p.name} to bill`}
                            className={`min-h-[38px] min-w-[44px] px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer tabular-nums ${
                              cartItem
                                ? "bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold shadow-subtle"
                                : "bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] hover:border-[#BFDBFE]"
                            }`}
                          >
                            <Plus strokeWidth={1.5} className="w-3.5 h-3.5" />
                            <span>{cartItem ? `${cartItem.quantity}` : "Add"}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* RIGHT / CHECKOUT PANEL: Customer, Cart Table, Summary & Tender (5 cols) */}
        <div className={`lg:col-span-5 sticky top-20 ${mobileTab === "cart" ? "block" : "hidden lg:block"}`}>
          <Card className="border border-[#E2E8F0] shadow-card rounded-[16px] overflow-hidden bg-white">
            {/* Mobile Back To Catalog Action (lg:hidden) */}
            <div className="lg:hidden px-4 py-2 bg-[#EFF6FF] border-b border-[#E2E8F0] flex items-center justify-between">
              <button
                type="button"
                onClick={() => setMobileTab("catalog")}
                className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#0F172A] cursor-pointer"
              >
                <ArrowLeft strokeWidth={1.5} className="w-4 h-4" />
                <span>Back to Products Catalog</span>
              </button>
              <span className="text-xs font-semibold text-[#1D4ED8] bg-white px-2.5 py-0.5 rounded-full border border-[#BFDBFE] tabular-nums">
                {cart.reduce((s, i) => s + i.quantity, 0)} in cart
              </span>
            </div>

            {/* 1. Customer Section */}
            <PosCustomerSelector
              shopId={shopId}
              isOpen={isCustomerSectionOpen}
              isUdharMode={paymentMethod === "credit"}
              refreshTick={refreshTick}
              selection={customerSelection}
              onOpenChange={setIsCustomerSectionOpen}
              onSelectionChange={setCustomerSelection}
            />

            {/* 2. Main Cart Area: Product | Qty | Price | Total | Remove */}
            <div className="p-0">
              <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-[#0F172A] uppercase tracking-wider text-[11px]">
                  <ShoppingBag strokeWidth={1.5} className="w-3.5 h-3.5 text-[#475569]" />
                  <span>{t.pos.currentBill} ({cart.reduce((s, i) => s + i.quantity, 0)})</span>
                </div>
                <span className="text-xs font-semibold text-[#0F172A] tabular-nums">
                  {t.pos.subtotal}: {formatINR(subtotal)}
                </span>
              </div>

              <div className="max-h-[28vh] overflow-y-auto overflow-x-auto">
                {cart.length === 0 ? (
                  <div className="py-10 text-center px-4 space-y-1.5">
                    <ShoppingBag strokeWidth={1.5} className="w-7 h-7 text-[#475569]/60 mx-auto" />
                    <p className="text-sm font-semibold text-[#0F172A]">{t.pos.emptyCartTitle}</p>
                    <p className="text-xs text-[#475569]">
                      {t.pos.emptyCartDesc}
                    </p>
                  </div>
                ) : (
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] uppercase text-[#475569] font-semibold tracking-wider sticky top-0">
                      <tr>
                        <th className="py-2 px-3">Product</th>
                        <th className="py-2 px-2 text-center">Qty</th>
                        <th className="py-2 px-2 text-right">Price</th>
                        <th className="py-2 px-3 text-right">Total</th>
                        <th className="py-2 px-2 text-center w-9"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {cart.map((item) => (
                        <tr key={item.product.id} className="hover:bg-[#F8FAFC]/80 transition-colors">
                          {/* Product */}
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-[#0F172A] truncate max-w-[140px]">
                              {item.product.name}
                            </div>
                            <div className="text-[11px] text-[#475569]">
                              {item.product.sku}
                            </div>
                          </td>

                          {/* Qty Stepper & Direct Editing */}
                          <td className="py-2.5 px-2 text-center">
                            <CartQuantitySelector
                              quantity={item.quantity}
                              maxStock={item.product.currentStock}
                              productName={item.product.name}
                              onUpdate={(newQty) => updateQuantity(item.product.id, newQty)}
                            />
                          </td>

                          {/* Unit Price */}
                          <td className="py-2.5 px-2 text-right text-[#475569] text-xs tabular-nums">
                            {formatINR(item.unitPrice)}
                          </td>

                          {/* Line Total */}
                          <td className="py-2.5 px-3 text-right font-semibold text-[#0F172A] tabular-nums">
                            {formatINR(item.subtotal)}
                          </td>

                          {/* Remove */}
                          <td className="py-2 px-2 text-center">
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.product.id)}
                              aria-label={`Remove ${item.product.name}`}
                              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center text-[#475569] hover:text-[#DC2626] rounded-lg hover:bg-[#FEE2E2]/60 transition-colors cursor-pointer"
                            >
                              <Trash2 strokeWidth={1.5} className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* 3. Sticky Order Summary & Checkout Footer */}
            <div className="p-4 bg-[#F8FAFC] border-t border-[#E2E8F0] space-y-3.5 text-xs">
              {/* Order Summary */}
              <div className="space-y-2 text-[#475569]">
                <div className="flex justify-between items-center text-xs">
                  <span>{t.pos.subtotal}</span>
                  <span className="font-semibold text-[#0F172A] tabular-nums">
                    {formatINR(subtotal)}
                  </span>
                </div>

                {/* Discount Section (Percentage-First) */}
                <div className="py-2 border-y border-[#E2E8F0] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-[#0F172A]">{t.pos.discount}</span>
                      {/* Mode toggle: % vs ₹ */}
                      <div className="inline-flex items-center bg-white border border-[#E2E8F0] p-0.5 rounded-lg text-[11px] font-semibold">
                        <button
                          type="button"
                          onClick={() => {
                            setDiscountType("percent");
                            setDiscountValue(0);
                          }}
                          className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                            discountType === "percent"
                              ? "bg-[#2563EB] text-white"
                              : "text-[#475569] hover:text-[#0F172A]"
                          }`}
                          title="Percentage discount"
                        >
                          %
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDiscountType("fixed");
                            setDiscountValue(0);
                          }}
                          className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                            discountType === "fixed"
                              ? "bg-[#2563EB] text-white"
                              : "text-[#475569] hover:text-[#0F172A]"
                          }`}
                          title="Fixed amount discount"
                        >
                          ₹
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 tabular-nums">
                      {discount > 0 && (
                        <span className="text-[11px] text-[#475569]">
                          ({discountType === "percent" ? `${discountValue}%` : `₹${discountValue}`})
                        </span>
                      )}
                      <span className="text-xs font-semibold text-[#16A34A]">
                        {discount > 0 ? `-${formatINR(discount)}` : "₹0"}
                      </span>
                    </div>
                  </div>

                  {discountType === "percent" ? (
                    <div className="flex items-center gap-1.5">
                      {[0, 5, 10, 15, 20].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setDiscountValue(pct)}
                          className={`flex-1 min-h-[34px] py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer tabular-nums ${
                            discountValue === pct
                              ? "bg-[#2563EB] text-white shadow-subtle"
                              : "bg-white border border-[#E2E8F0] text-[#0F172A] hover:bg-[#EFF6FF]/60"
                          }`}
                        >
                          {pct === 0 ? "0%" : `${pct}%`}
                        </button>
                      ))}

                      {/* Custom % input */}
                      <div className="relative w-16 shrink-0">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={discountValue || ""}
                          placeholder="%"
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => {
                            const val = Math.min(100, Math.max(0, parseFloat(e.target.value) || 0));
                            setDiscountValue(val);
                          }}
                          className="w-full h-[34px] pr-4 pl-1.5 text-center text-xs rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A] focus:outline-none focus:border-[#2563EB] tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[11px] text-[#475569] pointer-events-none">
                          %
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#475569]">Fixed rupee deduction:</span>
                      <div className="flex items-center gap-1">
                        <span className="text-[#475569] text-xs">₹</span>
                        <input
                          type="number"
                          min="0"
                          max={subtotal}
                          value={discountValue || ""}
                          placeholder="0"
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => {
                            const val = Math.min(subtotal, Math.max(0, parseFloat(e.target.value) || 0));
                            setDiscountValue(val);
                          }}
                          className="w-24 h-8 px-2 text-right text-xs rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A] focus:outline-none focus:border-[#2563EB] tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Optional GST Section */}
                <div className="py-2 border-b border-[#E2E8F0] space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer select-none min-h-[36px]">
                      <input
                        type="checkbox"
                        checked={applyGst}
                        onChange={(e) => setApplyGst(e.target.checked)}
                        className="w-4 h-4 rounded border-[#E2E8F0] accent-[#2563EB] cursor-pointer"
                      />
                      <span className="font-semibold text-[#0F172A] text-xs">{t.pos.applyGst}</span>
                    </label>
                    {applyGst ? (
                      <span className="text-xs font-bold text-[#1D4ED8] tabular-nums">+{formatINR(tax)}</span>
                    ) : (
                      <span className="text-xs text-[#475569] tabular-nums">Off (₹0)</span>
                    )}
                  </div>

                  {applyGst && (
                    <div className="space-y-2 pt-1 pl-6">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {[2.5, 5, 9].map((rate) => (
                          <button
                            key={rate}
                            type="button"
                            onClick={() => setTaxPercent(rate)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                              taxPercent === rate
                                ? "bg-[#2563EB] text-white border-[#2563EB]"
                                : "bg-white text-[#475569] border-[#E2E8F0] hover:border-[#2563EB] hover:text-[#2563EB]"
                            }`}
                          >
                            {rate}% GST
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1">
                          <label className="block text-[11px] text-[#475569] mb-0.5">{t.pos.gstRate}</label>
                          <select
                            value={taxPercent}
                            onChange={(e) => setTaxPercent(parseFloat(e.target.value) || 0)}
                            className="w-full h-8 px-2 text-xs rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                          >
                            <option value={2.5}>2.5% GST</option>
                            <option value={5}>5% GST</option>
                            <option value={9}>9% GST</option>
                            <option value={12}>12% GST</option>
                            <option value={18}>18% GST</option>
                            <option value={28}>28% GST</option>
                          </select>
                        </div>
                        <div className="flex-1">
                          <label className="block text-[11px] text-[#475569] mb-0.5">{t.pos.taxType}</label>
                          <select
                            value={taxType}
                            onChange={(e) => setTaxType(e.target.value as "cgst_sgst" | "igst")}
                            className="w-full h-8 px-2 text-xs rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                          >
                            <option value="cgst_sgst">Intrastate (CGST + SGST)</option>
                            <option value="igst">Interstate (IGST)</option>
                          </select>
                        </div>
                      </div>
                      <div className="text-[11px] text-[#475569] tabular-nums">
                        {taxType === "cgst_sgst"
                          ? `CGST ${Number((taxPercent / 2).toFixed(2))}% (${formatINR(tax / 2)}) + SGST ${Number((taxPercent / 2).toFixed(2))}% (${formatINR(tax / 2)})`
                          : `IGST ${taxPercent}% (${formatINR(tax)})`}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center pt-2.5">
                  <span className="text-sm font-bold text-[#0F172A] uppercase tracking-wide">
                    {t.pos.grandTotal}
                  </span>
                  <span className="text-2xl font-bold text-[#0F172A] tabular-nums tracking-tight">
                    {formatINR(grandTotal)}
                  </span>
                </div>
              </div>

              {/* Payment Method Chips */}
              <div className="pt-1 space-y-2.5">
                <label className="block text-[11px] uppercase font-semibold text-[#475569] tracking-wider">
                  {t.pos.paymentMode}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cash")}
                    className={`min-h-[44px] py-2 px-2 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      paymentMethod === "cash"
                        ? "bg-[#EFF6FF] text-[#1D4ED8] border-[#2563EB] ring-1 ring-[#2563EB]/25 font-bold"
                        : "bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#EFF6FF]/40 hover:text-[#0F172A]"
                    }`}
                  >
                    <Banknote strokeWidth={1.5} className="w-4 h-4" />
                    <span>{t.pos.cash}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("upi")}
                    className={`min-h-[44px] py-2 px-2 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      paymentMethod === "upi"
                        ? "bg-[#EFF6FF] text-[#1D4ED8] border-[#2563EB] ring-1 ring-[#2563EB]/25 font-bold"
                        : "bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#EFF6FF]/40 hover:text-[#0F172A]"
                    }`}
                  >
                    <QrCode strokeWidth={1.5} className="w-4 h-4" />
                    <span>{t.pos.upi}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod("split");
                      if (splitCash === 0 && grandTotal > 0) {
                        setSplitCash(Math.floor(grandTotal / 2));
                      }
                    }}
                    className={`min-h-[44px] py-2 px-2 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      paymentMethod === "split"
                        ? "bg-[#EFF6FF] text-[#1D4ED8] border-[#2563EB] ring-1 ring-[#2563EB]/25 font-bold"
                        : "bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#EFF6FF]/40 hover:text-[#0F172A]"
                    }`}
                  >
                    <Split strokeWidth={1.5} className="w-4 h-4" />
                    <span>{t.pos.splitCashUpi}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod("credit");
                      setIsCustomerSectionOpen(true);
                    }}
                    className={`min-h-[44px] py-2 px-2 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      paymentMethod === "credit"
                        ? "bg-[#EFF6FF] text-[#1D4ED8] border-[#2563EB] ring-1 ring-[#2563EB]/25 font-bold"
                        : "bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#EFF6FF]/40 hover:text-[#0F172A]"
                    }`}
                  >
                    <BookOpen strokeWidth={1.5} className="w-4 h-4" />
                    <span>{t.pos.udharCredit}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className={`min-h-[44px] py-2 px-2 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      paymentMethod === "card"
                        ? "bg-[#EFF6FF] text-[#1D4ED8] border-[#2563EB] ring-1 ring-[#2563EB]/25 font-bold"
                        : "bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#EFF6FF]/40 hover:text-[#0F172A]"
                    }`}
                  >
                    <CreditCard strokeWidth={1.5} className="w-4 h-4" />
                    <span>{t.pos.card}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("other")}
                    className={`min-h-[44px] py-2 px-2 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      paymentMethod === "other"
                        ? "bg-[#EFF6FF] text-[#1D4ED8] border-[#2563EB] ring-1 ring-[#2563EB]/25 font-bold"
                        : "bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#EFF6FF]/40 hover:text-[#0F172A]"
                    }`}
                  >
                    <Wallet strokeWidth={1.5} className="w-4 h-4" />
                    <span>{t.pos.other}</span>
                  </button>
                </div>

                {/* Split Cash + UPI Inputs */}
                {paymentMethod === "split" && (
                  <div className="p-3 rounded-xl bg-white border border-[#E2E8F0] grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-medium text-[#475569] mb-1">
                        Cash (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max={grandTotal}
                        step="0.01"
                        value={effectiveSplitCash || ""}
                        placeholder="0"
                        onChange={(e) => {
                          const v = Math.min(grandTotal, Math.max(0, parseFloat(e.target.value) || 0));
                          setSplitCash(v);
                        }}
                        className="w-full h-10 px-2.5 rounded-xl border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] focus:outline-none focus:border-[#2563EB] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#475569] mb-1">
                        UPI (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max={grandTotal}
                        step="0.01"
                        value={effectiveSplitUpi || ""}
                        placeholder="0"
                        onChange={(e) => {
                          const u = Math.min(grandTotal, Math.max(0, parseFloat(e.target.value) || 0));
                          setSplitCash(Math.max(0, Math.round((grandTotal - u) * 100) / 100));
                        }}
                        className="w-full h-10 px-2.5 rounded-xl border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] focus:outline-none focus:border-[#2563EB] tabular-nums"
                      />
                    </div>
                  </div>
                )}

                {/* Udhar Credit Inputs */}
                {paymentMethod === "credit" && (
                  <div className="p-3 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <label className="text-[#1D4ED8] font-semibold">Paid now (₹):</label>
                      <input
                        type="number"
                        min="0"
                        max={Math.max(0, grandTotal - 1)}
                        value={effectiveCreditPaid || ""}
                        placeholder="0"
                        onChange={(e) => {
                          const p = Math.min(grandTotal, Math.max(0, parseFloat(e.target.value) || 0));
                          setCreditPaidNow(p);
                        }}
                        className="w-24 h-9 px-2 text-right text-xs font-semibold rounded-lg border border-[#2563EB] bg-white text-[#0F172A] tabular-nums"
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs font-bold text-[#0F172A] tabular-nums">
                      <span>Added to Udhar balance:</span>
                      <span>{formatINR(effectiveCreditDue)}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Sticky Complete Sale CTA Button (56px Cobalt Pay ₹X) */}
              {isUdharBlocked && (
                <p className="text-xs font-semibold text-[#9A3412] bg-[#FFEDD5] border border-[#FED7AA] px-3 py-2 rounded-xl flex items-center gap-2">
                  <AlertTriangle strokeWidth={1.5} className="w-4 h-4 shrink-0" />
                  <span>Select or add a customer for Udhar</span>
                </p>
              )}

              <button
                type="button"
                onClick={handleCompleteSale}
                disabled={
                  cart.length === 0 ||
                  isProcessing ||
                  isUdharBlocked ||
                  isCustomerInvalidForNormal
                }
                className="w-full min-h-[56px] rounded-xl font-bold text-base text-white bg-[#2563EB] hover:bg-[#1D4ED8] shadow-accent hover:shadow-accent-lg active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 tabular-nums"
              >
                {isProcessing ? (
                  <span>{t.pos.savingBill}</span>
                ) : (
                  <>
                    <span>{t.pos.completeSale} • {formatINR(grandTotal)}</span>
                    <ArrowRight strokeWidth={1.5} className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </Card>
        </div>
      </div>

      {/* Mobile Floating Cart Summary Bar (lg:hidden) */}
      {cart.length > 0 && mobileTab === "catalog" && (
        <div className="lg:hidden fixed bottom-[76px] left-3 right-3 z-30 bg-[#0F172A] text-white p-3 rounded-2xl border border-[#2563EB]/40 shadow-card-hover flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#2563EB]/25 text-[#93C5FD] border border-[#2563EB]/40 flex items-center justify-center font-bold text-xs shrink-0 tabular-nums">
              {cart.reduce((s, i) => s + i.quantity, 0)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate tabular-nums">{formatINR(grandTotal)}</p>
              <p className="text-[11px] text-[#CBD5E1] font-medium truncate tabular-nums">
                {cart.length} {cart.length === 1 ? "item" : "items"} in bill
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileTab("cart")}
            className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.98] shadow-accent flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
          >
            <span>{t.pos.reviewAndPay}</span>
            <ArrowRight strokeWidth={1.5} className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Printable Receipt Modal */}
      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        sale={completedSale}
        onNewBill={clearCart}
      />
    </div>
  );
}
