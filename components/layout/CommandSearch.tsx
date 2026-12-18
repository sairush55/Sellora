"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useShop } from "@/hooks/useShop";
import { useLanguage } from "@/hooks/useLanguage";
import { productService } from "@/services/productService";
import { formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import {
  Search,
  LayoutDashboard,
  ReceiptText,
  Boxes,
  RotateCw,
  BarChart3,
  Settings,
  History,
  CalendarCheck,
  AlertTriangle,
  Truck,
  Tag,
  X,
  ArrowRight,
} from "lucide-react";

interface CommandSearchProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

interface SearchItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  kind: "page" | "product";
  icon?: React.ElementType;
  badgeText?: string;
  badgeVariant?: "healthy" | "warning" | "critical" | "neutral";
  priceText?: string;
}

const navPages: SearchItem[] = [
  { id: "p-dash", title: "Dashboard", subtitle: "Shop KPIs, alerts and 7-day sales", href: "/dashboard", kind: "page", icon: LayoutDashboard },
  { id: "p-pos", title: "New Bill (POS)", subtitle: "Create customer bill and take payment", href: "/sales/pos", kind: "page", icon: ReceiptText },
  { id: "p-inv", title: "Stock List", subtitle: "Live stock levels and restock", href: "/inventory", kind: "page", icon: Boxes },
  { id: "p-prod", title: "Products Catalog", subtitle: "Add, edit, or upload PDF invoice", href: "/inventory/products", kind: "page", icon: Boxes },
  { id: "p-reord", title: "Reorders Queue", subtitle: "Low stock and suggested orders", href: "/inventory/reorders", kind: "page", icon: RotateCw },
  { id: "p-alerts", title: "Stock Alerts", subtitle: "Items needing attention", href: "/inventory/stock-alerts", kind: "page", icon: AlertTriangle },
  { id: "p-hist", title: "Sales History", subtitle: "Past bills and receipts", href: "/sales/history", kind: "page", icon: History },
  { id: "p-daily", title: "Daily Summary", subtitle: "Daily counter sales totals", href: "/sales/daily-summary", kind: "page", icon: CalendarCheck },
  { id: "p-sup", title: "Suppliers", subtitle: "Supplier list and lead times", href: "/inventory/suppliers", kind: "page", icon: Truck },
  { id: "p-cat", title: "Categories", subtitle: "Product groups", href: "/inventory/categories", kind: "page", icon: Tag },
  { id: "p-ana", title: "Analytics", subtitle: "Trends, profit and category breakdown", href: "/analytics", kind: "page", icon: BarChart3 },
  { id: "p-set", title: "Shop Settings", subtitle: "Shop profile and preferences", href: "/settings", kind: "page", icon: Settings },
];

export function CommandSearch({ isOpen, onOpen, onClose }: CommandSearchProps) {
  const router = useRouter();
  const { shop } = useShop();
  const { t } = useLanguage();
  const shopId = shop?.id || "shop-1";

  const localizedNavPages: SearchItem[] = useMemo(
    () => [
      { id: "p-dash", title: t.nav.dashboard, subtitle: t.dashboard.needsAttention, href: "/dashboard", kind: "page", icon: LayoutDashboard },
      { id: "p-pos", title: t.nav.newBillPos, subtitle: t.pos.subtitle, href: "/sales/pos", kind: "page", icon: ReceiptText },
      { id: "p-inv", title: t.nav.stockList, subtitle: t.inventory.subtitle, href: "/inventory", kind: "page", icon: Boxes },
      { id: "p-prod", title: t.nav.products, subtitle: t.inventory.catalogTitle, href: "/inventory/products", kind: "page", icon: Boxes },
      { id: "p-reord", title: t.nav.reorders, subtitle: t.dashboard.allReorders, href: "/inventory/reorders", kind: "page", icon: RotateCw },
      { id: "p-alerts", title: t.nav.stockAlerts, subtitle: t.dashboard.lowStock, href: "/inventory/stock-alerts", kind: "page", icon: AlertTriangle },
      { id: "p-hist", title: t.nav.salesHistory, subtitle: t.nav.billing, href: "/sales/history", kind: "page", icon: History },
      { id: "p-daily", title: t.nav.dailySummary, subtitle: t.nav.billing, href: "/sales/daily-summary", kind: "page", icon: CalendarCheck },
      { id: "p-sup", title: t.nav.suppliers, subtitle: t.nav.stock, href: "/inventory/suppliers", kind: "page", icon: Truck },
      { id: "p-cat", title: t.nav.categories, subtitle: t.nav.stock, href: "/inventory/categories", kind: "page", icon: Tag },
      { id: "p-ana", title: t.nav.analytics, subtitle: t.nav.reports, href: "/analytics", kind: "page", icon: BarChart3 },
      { id: "p-set", title: t.nav.settings, subtitle: t.common.shopSettings, href: "/settings", kind: "page", icon: Settings },
    ],
    [t]
  );

  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Global Ctrl+K / Cmd+K toggle
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          onOpen();
        }
      } else if (isOpen && e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const results = useMemo<SearchItem[]>(() => {
    if (!isOpen) return [];
    const q = query.trim().toLowerCase();

    const matchedPages = localizedNavPages.filter(
      (p) =>
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q)
    );

    const productItems: SearchItem[] = [];
    if (q.length >= 1) {
      const allProducts = productService.getProducts(shopId);
      for (const prod of allProducts) {
        if (
          prod.name.toLowerCase().includes(q) ||
          prod.sku.toLowerCase().includes(q)
        ) {
          const isOut = prod.currentStock <= 0;
          const isLow = prod.currentStock > 0 && prod.currentStock <= prod.minStock;
          productItems.push({
            id: `prod-${prod.id}`,
            title: prod.name,
            subtitle: `${prod.sku} • ${prod.currentStock} ${prod.unit} left`,
            href: "/inventory/products",
            kind: "product",
            icon: Boxes,
            badgeText: isOut ? "Out" : isLow ? "Low" : "OK",
            badgeVariant: isOut ? "critical" : isLow ? "warning" : "healthy",
            priceText: formatINR(prod.sellingPrice),
          });
          if (productItems.length >= 6) break;
        }
      }
    }

    return [...matchedPages.slice(0, 6), ...productItems];
  }, [isOpen, query, shopId]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleSelect = (item: SearchItem) => {
    onClose();
    router.push(item.href);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === "Enter" && results[selectedIndex]) {
      e.preventDefault();
      handleSelect(results[selectedIndex]);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Quick command search"
    >
      <div
        className="fixed inset-0 bg-[#1A1A1A]/35 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-xl rounded-[16px] border border-[#ECECE6] bg-white shadow-card-hover overflow-hidden">
        {/* Search Input Row */}
        <div className="flex items-center gap-3 px-4 border-b border-[#ECECE6]">
          <Search strokeWidth={1.5} className="w-5 h-5 text-[#5F6368] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder={t.common.searchPlaceholder}
            aria-label="Search pages and products"
            className="w-full h-14 text-sm sm:text-base text-[#1A1A1A] placeholder:text-[#5F6368] bg-transparent border-0 outline-none focus:ring-0"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#5F6368] hover:text-[#1A1A1A] hover:bg-[#FAFAF7] cursor-pointer"
          >
            <X strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-1">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#5F6368]">
              No matching pages or products for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((item, idx) => {
              const Icon = item.icon || Boxes;
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full min-h-[48px] px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                    active ? "bg-[#FEF9C3] text-[#1A1A1A]" : "hover:bg-[#FAFAF7] text-[#1A1A1A]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-white border border-[#ECECE6] flex items-center justify-center text-[#1A1A1A] shrink-0">
                      <Icon strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{item.title}</p>
                      <p className="text-xs text-[#5F6368] truncate">{item.subtitle}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.badgeText && (
                      <Badge variant={item.badgeVariant || "neutral"} dot>
                        {item.badgeText}
                      </Badge>
                    )}
                    {item.priceText && (
                      <span className="text-xs font-semibold text-[#1A1A1A] tabular-nums">
                        {item.priceText}
                      </span>
                    )}
                    <ArrowRight strokeWidth={1.5} className="w-4 h-4 text-[#5F6368]" aria-hidden="true" />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 py-2.5 bg-[#FAFAF7] border-t border-[#ECECE6] flex items-center justify-between text-xs text-[#5F6368]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#ECECE6] text-[11px] font-medium">↑↓</kbd>
              navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#ECECE6] text-[11px] font-medium">Enter</kbd>
              open
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#ECECE6] text-[11px] font-medium">Esc</kbd>
            close
          </span>
        </div>
      </div>
    </div>
  );
}
