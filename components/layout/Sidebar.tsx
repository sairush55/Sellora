"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useShop } from "@/hooks/useShop";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import {
  LayoutDashboard,
  ReceiptText,
  History,
  CalendarCheck,
  Boxes,
  AlertTriangle,
  RotateCw,
  BarChart3,
  Settings,
  Store,
  LogOut,
  Layers,
  Tag,
  Truck,
  BookOpen,
  PackagePlus,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
}

interface NavSection {
  title?: string;
  items: NavItem[];
}

export function Sidebar({ className = "" }: { className?: string }) {
  const pathname = usePathname();
  const { shop } = useShop();
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const merchantName = shop?.ownerName || user?.name || "Merchant";

  const navSections: NavSection[] = [
    {
      items: [
        { label: t.nav.dashboard, href: "/dashboard", icon: LayoutDashboard },
      ],
    },
    {
      title: t.nav.billing,
      items: [
        { label: t.nav.newBillPos, href: "/sales/pos", icon: ReceiptText, badge: t.nav.quickBadge },
        { label: t.nav.salesHistory, href: "/sales/history", icon: History },
        { label: t.nav.udharLedger, href: "/sales/udhar", icon: BookOpen },
        { label: t.nav.dailySummary, href: "/sales/daily-summary", icon: CalendarCheck },
      ],
    },
    {
      title: t.nav.stock,
      items: [
        { label: t.nav.stockList, href: "/inventory", icon: Layers },
        { label: t.nav.products, href: "/inventory/products", icon: Boxes },
        { label: t.nav.reorders, href: "/inventory/reorders", icon: RotateCw },
        { label: t.nav.stockAlerts, href: "/inventory/stock-alerts", icon: AlertTriangle },
        { label: t.nav.purchases, href: "/inventory/purchases", icon: PackagePlus },
        { label: t.nav.suppliers, href: "/inventory/suppliers", icon: Truck },
        { label: t.nav.categories, href: "/inventory/categories", icon: Tag },
      ],
    },
    {
      title: t.nav.reports,
      items: [
        { label: t.nav.analytics, href: "/analytics", icon: BarChart3 },
        { label: t.nav.settings, href: "/settings", icon: Settings },
      ],
    },
  ];

  return (
    <aside
      aria-label="Sidebar navigation"
      className={cn(
        "flex h-[calc(100vh-4rem)] w-64 flex-col border-r border-[#E2E8F0] bg-white select-none",
        className
      )}
    >
      {/* Active Shop Badge */}
      <div className="px-3 pt-3.5 pb-2">
        <div className="flex items-center gap-2.5 p-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB] text-white shrink-0">
            <Store strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#0F172A] truncate">
              {shop?.name || "Your Shop"}
            </p>
            <p className="text-[11px] text-[#475569] truncate">
              {merchantName} • ₹ INR
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Main menu" className="flex-1 overflow-y-auto px-3 py-2 space-y-4">
        {navSections.map((section, idx) => (
          <div key={idx} className="space-y-1">
            {section.title && (
              <p className="px-3 pt-1 text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                {section.title}
              </p>
            )}
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" &&
                  item.href !== "/inventory" &&
                  pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group flex items-center justify-between px-3 rounded-xl min-h-[44px] text-sm font-medium transition-colors",
                    isActive
                      ? "bg-[#EFF6FF] text-[#1D4ED8] font-bold"
                      : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      strokeWidth={1.5}
                      className={cn(
                        "w-4 h-4 shrink-0 transition-colors",
                        isActive ? "text-[#2563EB]" : "text-[#475569] group-hover:text-[#0F172A]"
                      )}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.badge && (
                    <span className="ml-auto text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#2563EB] text-white">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User Footer */}
      <div className="p-3 border-t border-[#E2E8F0]">
        <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-full bg-[#0F172A] text-white font-bold text-xs flex items-center justify-center shrink-0">
              {merchantName ? merchantName[0].toUpperCase() : "M"}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#0F172A] truncate">
                {merchantName}
              </p>
              <p className="text-[11px] text-[#475569] truncate">
                {shop?.name || "Shop"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => logout()}
            aria-label="Sign out"
            title="Sign out"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#475569] hover:text-[#DC2626] hover:bg-[#FEE2E2]/60 rounded-xl transition-colors cursor-pointer"
          >
            <LogOut strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
