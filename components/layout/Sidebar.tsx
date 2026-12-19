"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { SelloraLogo } from "@/components/branding/SelloraLogo";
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
        "flex h-screen w-64 flex-col border-r border-[#ECECE6] bg-white select-none",
        className
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center px-5 border-b border-[#ECECE6]">
        <Link href="/dashboard" className="inline-flex items-center min-h-[44px]" aria-label="SELLORA dashboard">
          <SelloraLogo size="sm" showTagline={false} />
        </Link>
      </div>

      {/* Active Shop Badge */}
      <div className="px-3 pt-3 pb-2">
        <div className="flex items-center gap-2.5 rounded-2xl border border-[#ECECE6] bg-[#FAFAF7] p-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eab308] text-[#1A1A1A] shrink-0">
            <Store strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#1A1A1A] truncate">
              {shop?.name || "Your Shop"}
            </p>
            <p className="text-[11px] text-[#5F6368] truncate">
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
              <p className="px-3 pt-1 text-[11px] font-semibold uppercase tracking-wider text-[#5F6368]">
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
                    "group flex items-center justify-between rounded-xl px-3 min-h-[44px] text-sm font-medium transition-colors",
                    isActive
                      ? "bg-[#FEF9C3] text-[#1A1A1A] font-semibold"
                      : "text-[#5F6368] hover:bg-[#FAFAF7] hover:text-[#1A1A1A]"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      strokeWidth={1.5}
                      className={cn(
                        "w-4 h-4 shrink-0 transition-colors",
                        isActive ? "text-[#1A1A1A]" : "text-[#5F6368] group-hover:text-[#1A1A1A]"
                      )}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.badge && (
                    <span className="ml-auto text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#eab308] text-[#1A1A1A]">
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
      <div className="p-3 border-t border-[#ECECE6]">
        <div className="flex items-center justify-between gap-2 rounded-xl p-2 bg-[#FAFAF7] border border-[#ECECE6]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-full bg-[#1A1A1A] text-white font-semibold text-xs flex items-center justify-center shrink-0">
              {merchantName ? merchantName[0].toUpperCase() : "M"}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#1A1A1A] truncate">
                {merchantName}
              </p>
              <p className="text-[11px] text-[#5F6368] truncate">
                {shop?.name || "Shop"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => logout()}
            aria-label="Sign out"
            title="Sign out"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#5F6368] hover:text-[#DC2626] hover:bg-[#FEE2E2]/60 rounded-xl transition-colors cursor-pointer"
          >
            <LogOut strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
