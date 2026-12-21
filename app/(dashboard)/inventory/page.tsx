"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useShop } from "@/hooks/useShop";
import { useLanguage } from "@/hooks/useLanguage";
import { productService } from "@/services/productService";
import { categoryService } from "@/services/categoryService";
import { supplierService } from "@/services/supplierService";
import { inventoryMovementService } from "@/services/inventoryMovementService";
import { Product, Category, Supplier, InventoryMovement, RestockInput, ManualAdjustmentInput } from "@/types/inventory";
import { EmptyState } from "@/components/ui/EmptyState";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatCard } from "@/components/ui/StatCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { CountUp } from "@/components/ui/CountUp";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/Table";
import { formatINR, formatNumberIN } from "@/lib/utils";
import { RestockModal } from "@/components/inventory/RestockModal";
import { MovementHistoryModal } from "@/components/inventory/MovementHistoryModal";
import {
  Boxes,
  PackagePlus,
  Sliders,
  History,
  Search,
  ArrowRight,
  TrendingDown,
  AlertTriangle,
  Plus,
} from "lucide-react";
import Link from "next/link";

export default function InventoryOverviewPage() {
  const { shop } = useShop();
  const { t } = useLanguage();
  const shopId = shop.id;

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  // Modals state
  const [isRestockOpen, setIsRestockOpen] = useState(false);
  const [restockMode, setRestockMode] = useState<"RESTOCK" | "MANUAL_ADJUSTMENT">("RESTOCK");
  const [selectedProductForModal, setSelectedProductForModal] = useState<Product | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const loadData = () => {
    const p = productService.getProducts(shopId);
    const c = categoryService.getCategories(shopId);
    const s = supplierService.getSuppliers(shopId);
    const m = inventoryMovementService.getMovements(shopId);

    setProducts(p);
    setCategories(c);
    setSuppliers(s);
    setMovements(m);
  };

  useEffect(() => {
    loadData();
  }, [shopId]);

  // Handle Restock action
  const handleRestockSubmit = (input: RestockInput) => {
    const res = inventoryMovementService.receiveStock(shopId, input);
    if (res.movement) {
      loadData();
      return { success: true };
    }
    return { success: false, error: res.error };
  };

  // Handle Adjustment action
  const handleAdjustmentSubmit = (input: ManualAdjustmentInput) => {
    const res = inventoryMovementService.adjustStock(shopId, input);
    if (res.movement) {
      loadData();
      return { success: true };
    }
    return { success: false, error: res.error };
  };

  // Open modal targeting specific product
  const triggerRestock = (product: Product, mode: "RESTOCK" | "MANUAL_ADJUSTMENT" = "RESTOCK") => {
    setSelectedProductForModal(product);
    setRestockMode(mode);
    setIsRestockOpen(true);
  };

  // Filtered products list
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase()) ||
        (p.supplierName && p.supplierName.toLowerCase().includes(search.toLowerCase()));

      const matchesCat = selectedCategory === "all" || p.categoryId === selectedCategory;
      const matchesStatus = selectedStatus === "all" || p.status === selectedStatus;

      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [products, search, selectedCategory, selectedStatus]);

  // Inventory KPI metrics
  const totalStockUnits = products.reduce((sum, p) => sum + p.currentStock, 0);
  const inventoryValuation = products.reduce(
    (sum, p) => sum + p.currentStock * p.costPrice,
    0
  );
  const lowStockCount = products.filter((p) => p.status === "low_stock" || p.status === "out_of_stock").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.inventory.title}
        description={t.inventory.subtitle}
        actions={
          <>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setSelectedProductForModal(null);
                setRestockMode("RESTOCK");
                setIsRestockOpen(true);
              }}
            >
              <PackagePlus strokeWidth={1.5} className="w-4 h-4" />
              <span>{t.inventory.addIncoming}</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsHistoryOpen(true)}
            >
              <History strokeWidth={1.5} className="w-4 h-4" />
              <span>{t.inventory.history} ({movements.length})</span>
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSelectedProductForModal(null);
                setRestockMode("MANUAL_ADJUSTMENT");
                setIsRestockOpen(true);
              }}
            >
              <Sliders strokeWidth={1.5} className="w-4 h-4 text-[#2563EB]" />
              <span>{t.inventory.adjustStock}</span>
            </Button>
          </>
        }
      />

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Total Products"
          value={<CountUp value={products.length} formatter={(v) => `${Math.round(v)} products`} />}
          subtitle="In your catalog"
          icon={<Boxes strokeWidth={1.5} className="w-4 h-4 text-[#0F172A]" />}
        />

        <StatCard
          title="Units in Stock"
          value={<CountUp value={totalStockUnits} formatter={(v) => `${formatNumberIN(Math.round(v))} units`} />}
          subtitle="Across all products"
          icon={<PackagePlus strokeWidth={1.5} className="w-4 h-4 text-[#16A34A]" />}
        />

        <StatCard
          title="Stock Value"
          value={<CountUp value={inventoryValuation} formatter={(v) => formatINR(Math.round(v))} />}
          subtitle="At purchase / cost price"
          icon={<TrendingDown strokeWidth={1.5} className="w-4 h-4 text-[#2563EB]" />}
        />

        <StatCard
          title="Need Restock"
          value={<CountUp value={lowStockCount} formatter={(v) => `${Math.round(v)} products`} />}
          subtitle="At or below minimum level"
          change={lowStockCount > 0 ? -12.5 : 0}
          changeLabel="stockout exposure"
          icon={<AlertTriangle strokeWidth={1.5} className="w-4 h-4 text-[#DC2626]" />}
        />
      </div>

      {/* Filter Bar */}
      <div className="surface-card p-3.5 sm:p-4 space-y-3">
        <div className="relative w-full">
          <Search strokeWidth={1.5} className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#475569]" />
          <input
            type="text"
            placeholder={t.inventory.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pl-10 pr-3 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] bg-[#F8FAFC] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 justify-between">
          {/* Quick Status Filter Pills: All / Low / Out */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter stock by status">
            {[
              { id: "all", label: t.common.all },
              { id: "low_stock", label: t.common.low },
              { id: "out_of_stock", label: t.common.out },
            ].map((pill) => {
              const active = selectedStatus === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setSelectedStatus(pill.id)}
                  className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#2563EB] border-[#2563EB] text-white"
                      : "bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] hover:bg-white"
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by category"
              className="min-h-[44px] px-3 rounded-xl border border-[#E2E8F0] text-xs text-[#0F172A] bg-[#F8FAFC] focus:outline-none truncate"
            >
              <option value="all">{t.inventory.allCategories}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <Link href="/inventory/products" className="w-full sm:w-auto">
            <Button variant="outline" size="sm" className="w-full sm:w-auto justify-center">
              {t.inventory.manageCatalog}
              <ArrowRight strokeWidth={1.5} className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* 1. Mobile Cards View (Easy Thumb-Friendly Interface) */}
      <div className="space-y-3 md:hidden">
        {filteredProducts.length === 0 && products.length === 0 ? (
          <EmptyState
            icon={<Boxes className="w-7 h-7" />}
            title="No products yet"
            description="Add your first product to start tracking stock levels and making sales."
            action={
              <Link href="/inventory/products">
                <Button variant="primary" size="sm" className="w-full justify-center">
                  <Plus className="w-3.5 h-3.5 mr-1.5" />
                  Add Your First Product
                </Button>
              </Link>
            }
          />
        ) : filteredProducts.length === 0 ? (
          <div className="py-10 text-center text-[#475569] text-xs surface-card p-4">
            No products match your search or filter.
          </div>
        ) : (
          filteredProducts.map((p) => {
            const avgDailySales = Math.max(
              1,
              Math.round(p.openingStock > 0 ? p.openingStock / 10 : 3)
            );
            const daysRemaining = Math.max(
              0,
              Math.round(p.currentStock / avgDailySales)
            );

            return (
              <div
                key={p.id}
                className="surface-card p-4 space-y-3"
              >
                {/* Header: Product Name, SKU, Status Badge */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {p.imageUrl ? (
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="w-10 h-10 rounded-xl object-cover border border-[#E2E8F0] shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#475569] shrink-0">
                        <Boxes strokeWidth={1.5} className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold text-[#0F172A] text-sm truncate leading-snug">
                        {p.name}
                      </p>
                      <p className="text-xs text-[#475569] truncate tabular-nums">
                        {p.sku} • {p.categoryName || "General"}
                      </p>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className="shrink-0">
                    {p.status === "healthy" && <Badge variant="healthy" dot>OK</Badge>}
                    {p.status === "low_stock" && <Badge variant="warning" dot>Low</Badge>}
                    {p.status === "out_of_stock" && <Badge variant="critical" dot>Out</Badge>}
                    {p.status === "overstocked" && <Badge variant="yellow" dot>Surplus</Badge>}
                  </div>
                </div>

                {/* Metrics Grid: Stock, Price, Days */}
                <div className="grid grid-cols-3 gap-2 p-2.5 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] text-center tabular-nums">
                  <div>
                    <span className="text-[11px] uppercase text-[#475569] font-semibold block">
                      Stock
                    </span>
                    <span className="text-sm font-bold text-[#0F172A]">
                      {p.currentStock} {p.unit}
                    </span>
                    <span className="text-[11px] text-[#475569] block">Min: {p.minStock}</span>
                  </div>

                  <div>
                    <span className="text-[11px] uppercase text-[#475569] font-semibold block">
                      Price
                    </span>
                    <span className="text-sm font-bold text-[#0F172A]">
                      {formatINR(p.sellingPrice)}
                    </span>
                    <span className="text-[11px] text-[#475569] block">Cost: {formatINR(p.costPrice)}</span>
                  </div>

                  <div>
                    <span className="text-[11px] uppercase text-[#475569] font-semibold block">
                      Runout
                    </span>
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold mt-0.5 ${
                        daysRemaining <= 1
                          ? "bg-[#FEE2E2] text-[#B91C1C]"
                          : daysRemaining <= 3
                          ? "bg-[#FFEDD5] text-[#9A3412]"
                          : "bg-[#DCFCE7] text-[#15803D]"
                      }`}
                    >
                      {daysRemaining === 0 ? "Depleted" : `${daysRemaining}d left`}
                    </span>
                    <span className="text-[11px] text-[#475569] block mt-0.5">{avgDailySales}/day</span>
                  </div>
                </div>

                {/* Quick Action Touch Bar */}
                <div className="flex items-center gap-2 pt-0.5">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => triggerRestock(p, "MANUAL_ADJUSTMENT")}
                    className="flex-1 justify-center"
                  >
                    <Sliders strokeWidth={1.5} className="w-4 h-4 text-[#475569]" />
                    <span>Adjust</span>
                  </Button>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => triggerRestock(p, "RESTOCK")}
                    className="flex-1 justify-center"
                  >
                    <PackagePlus strokeWidth={1.5} className="w-4 h-4" />
                    <span>+ Restock</span>
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 2. Desktop Inventory Table with Required Columns */}
      <div className="hidden md:block">
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Product</TableHead>
                  <TableHead className="text-center">Current Stock</TableHead>
                  <TableHead className="text-right">Selling Price</TableHead>
                  <TableHead className="text-center">Avg Daily Sales</TableHead>
                  <TableHead className="text-center">Days Remaining</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead className="text-right">Quick Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.length === 0 && products.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={8}>
                      <EmptyState
                        icon={<Boxes strokeWidth={1.5} className="w-7 h-7" />}
                        title="No products yet"
                        description="Add your first product to start tracking stock levels and making sales."
                        action={
                          <Link href="/inventory/products">
                            <Button variant="primary" size="sm">
                              <Plus strokeWidth={1.5} className="w-4 h-4" />
                              <span>Add Your First Product</span>
                            </Button>
                          </Link>
                        }
                      />
                    </TableCell>
                  </TableRow>
                ) : filteredProducts.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={8} className="py-12 text-center text-[#475569]">
                      No products match your search or filter.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProducts.map((p) => {
                    const avgDailySales = Math.max(
                      1,
                      Math.round(p.openingStock > 0 ? p.openingStock / 10 : 3)
                    );
                    const daysRemaining = Math.max(
                      0,
                      Math.round(p.currentStock / avgDailySales)
                    );

                    return (
                      <TableRow key={p.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            {p.imageUrl ? (
                              <img
                                src={p.imageUrl}
                                alt={p.name}
                                className="w-10 h-10 rounded-xl object-cover border border-[#E2E8F0] shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#475569] shrink-0">
                                <Boxes strokeWidth={1.5} className="w-4 h-4" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="font-semibold text-[#0F172A] truncate max-w-[200px] sm:max-w-[240px]">
                                {p.name}
                              </p>
                              <div className="text-xs text-[#475569] tabular-nums">
                                {p.sku} • {p.categoryName || "General"}
                              </div>
                              {p.expiryDate && (
                                <div className="text-xs font-medium text-[#EA580C] mt-0.5 tabular-nums">
                                  Exp: {p.expiryDate}{p.batchNumber ? ` (${p.batchNumber})` : ""}
                                </div>
                              )}
                            </div>
                          </div>
                        </TableCell>

                        <TableCell className="text-center tabular-nums">
                          <span className="text-sm font-bold text-[#0F172A]">
                            {p.currentStock}
                          </span>
                          <span className="text-[#475569] text-xs block">
                            {p.unit} (Min: {p.minStock})
                          </span>
                        </TableCell>

                        <TableCell className="text-right font-semibold text-[#0F172A] tabular-nums">
                          {formatINR(p.sellingPrice)}
                        </TableCell>

                        <TableCell className="text-center text-[#0F172A] font-medium tabular-nums">
                          {avgDailySales} {p.unit}/day
                        </TableCell>

                        <TableCell className="text-center tabular-nums">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              daysRemaining <= 1
                                ? "bg-[#FEE2E2] text-[#B91C1C]"
                                : daysRemaining <= 3
                                ? "bg-[#FFEDD5] text-[#9A3412]"
                                : "bg-[#DCFCE7] text-[#15803D]"
                            }`}
                          >
                            {daysRemaining === 0 ? "Depleted" : `${daysRemaining} days`}
                          </span>
                        </TableCell>

                        <TableCell className="text-center">
                          {p.status === "healthy" && (
                            <Badge variant="healthy" dot>
                              OK
                            </Badge>
                          )}
                          {p.status === "low_stock" && (
                            <Badge variant="warning" dot>
                              Low
                            </Badge>
                          )}
                          {p.status === "out_of_stock" && (
                            <Badge variant="critical" dot>
                              Out
                            </Badge>
                          )}
                          {p.status === "overstocked" && (
                            <Badge variant="info" dot>
                              Surplus
                            </Badge>
                          )}
                        </TableCell>

                        <TableCell className="text-[#475569] truncate max-w-[160px]">
                          <div className="font-medium text-[#0F172A] truncate">
                            {p.supplierName || "Direct / Local"}
                          </div>
                          <div className="text-xs text-[#475569] tabular-nums">
                            Lead: {p.supplierLeadTime}d • MOQ: {p.minOrderQuantity}
                          </div>
                        </TableCell>

                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => triggerRestock(p, "RESTOCK")}
                          >
                            <PackagePlus strokeWidth={1.5} className="w-4 h-4 text-[#2563EB]" />
                            <span>Restock</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Restock & Adjustment Modal */}
      <RestockModal
        isOpen={isRestockOpen}
        onClose={() => {
          setIsRestockOpen(false);
          setSelectedProductForModal(null);
        }}
        products={products}
        suppliers={suppliers}
        preselectedProduct={selectedProductForModal}
        initialMode={restockMode}
        onRestock={handleRestockSubmit}
        onAdjust={handleAdjustmentSubmit}
      />

      {/* Movement Ledger Drawer */}
      <MovementHistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        movements={movements}
      />
    </div>
  );
}
