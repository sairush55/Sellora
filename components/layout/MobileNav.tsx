"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  ReceiptText,
  Boxes,
  Menu,
  AlertTriangle,
  CalendarCheck,
  X,
  History,
  RotateCw,
  BarChart3,
  Settings,
  LogOut,
  Smartphone,
  Truck,
  Tag,
  BookOpen,
  PackagePlus,
} from "lucide-react";
import { SelloraLogo } from "../branding/SelloraLogo";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { useShop } from "@/hooks/useShop";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";

interface MobileNavProps {
  isOpen: boolean;
  onOpen?: () => void;
  onClose: () => void;
}

interface MobileNavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

interface MobileNavSection {
  title: string;
  items: MobileNavItem[];
}

export function MobileNav({ isOpen, onOpen, onClose }: MobileNavProps) {
  const pathname = usePathname();
  const { shop } = useShop();
  const { logout } = useAuth();
  const { t } = useLanguage();

  const bottomLinks: MobileNavItem[] = [
    { label: t.nav.home, href: "/dashboard", icon: LayoutDashboard },
    { label: t.nav.billing, href: "/sales/pos", icon: ReceiptText },
    { label: t.nav.stock, href: "/inventory", icon: Boxes },
  ];

  const drawerSections: MobileNavSection[] = [
    {
      title: t.nav.billing,
      items: [
        { label: t.nav.newBillPos, href: "/sales/pos", icon: ReceiptText },
        { label: t.nav.salesHistory, href: "/sales/history", icon: History },
        { label: t.nav.udharLedger, href: "/sales/udhar", icon: BookOpen },
        { label: t.nav.dailySummary, href: "/sales/daily-summary", icon: CalendarCheck },
      ],
    },
    {
      title: t.nav.stock,
      items: [
        { label: t.nav.stockList, href: "/inventory", icon: Boxes },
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
        { label: t.common.shopSettings, href: "/settings", icon: Settings },
      ],
    },
  ];

  return (
    <>
      {/* 1. Fixed 4-Item Bottom Tab Bar on Mobile */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 border-t border-[#ECECE6] backdrop-blur-md px-2 py-1 flex items-center justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.05)]"
      >
        {bottomLinks.map((link) => {
          const Icon = link.icon;
          const isActive =
            pathname === link.href ||
            (link.href !== "/dashboard" && pathname.startsWith(link.href));

          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex flex-col items-center justify-center min-h-[48px] min-w-[64px] px-3 py-1 rounded-xl transition-colors",
                isActive
                  ? "bg-[#FEF9C3] text-[#1A1A1A] font-semibold"
                  : "text-[#5F6368] hover:text-[#1A1A1A]"
              )}
            >
              <Icon strokeWidth={1.5} className="w-5 h-5" aria-hidden="true" />
              <span className="text-[11px] mt-0.5 leading-tight">{link.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => (onOpen ? onOpen() : onClose())}
          aria-label="Open full shop menu"
          aria-expanded={isOpen}
          className={cn(
            "flex flex-col items-center justify-center min-h-[48px] min-w-[64px] px-3 py-1 rounded-xl transition-colors cursor-pointer",
            isOpen
              ? "bg-[#FEF9C3] text-[#1A1A1A] font-semibold"
              : "text-[#5F6368] hover:text-[#1A1A1A]"
          )}
        >
          <Menu strokeWidth={1.5} className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] mt-0.5 leading-tight">{t.nav.more}</span>
        </button>
      </nav>

      {/* 2. Slide-out Drawer Menu */}
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Shop menu">
          <div
            className="fixed inset-0 bg-[#1A1A1A]/35 backdrop-blur-xs transition-opacity"
            onClick={onClose}
            aria-hidden="true"
          />

          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white border-r border-[#ECECE6] shadow-card-hover flex flex-col z-10">
            <div className="flex items-center justify-between px-4 h-16 border-b border-[#ECECE6]">
              <SelloraLogo size="sm" showTagline={false} />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#5F6368] hover:text-[#1A1A1A] rounded-xl cursor-pointer"
              >
                <X strokeWidth={1.5} className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="px-4 py-3 bg-[#FAFAF7] border-b border-[#ECECE6]">
              <p className="text-xs font-bold text-[#1A1A1A] truncate">{shop?.name || "Your Shop"}</p>
              <p className="text-xs text-[#5F6368] capitalize">{shop?.businessType || "Retail"} • ₹ INR</p>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-5">
              <Link
                href="/dashboard"
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-3 min-h-[44px] rounded-xl text-sm font-medium",
                  pathname === "/dashboard"
                    ? "bg-[#FEF9C3] text-[#1A1A1A] font-semibold"
                    : "text-[#5F6368] hover:bg-[#FAFAF7] hover:text-[#1A1A1A]"
                )}
              >
                <LayoutDashboard strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
                <span>{t.nav.dashboard}</span>
              </Link>

              <div className="px-1">
                <LanguageSwitcher className="w-full justify-between" />
              </div>

              {drawerSections.map((section, idx) => (
                <div key={idx} className="space-y-1">
                  <p className="text-[11px] uppercase font-semibold tracking-wider text-[#5F6368] px-3">
                    {section.title}
                  </p>
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onClose}
                        className={cn(
                          "flex items-center gap-3 px-3 min-h-[44px] rounded-xl text-sm font-medium",
                          isActive
                            ? "bg-[#FEF9C3] text-[#1A1A1A] font-semibold"
                            : "text-[#5F6368] hover:bg-[#FAFAF7] hover:text-[#1A1A1A]"
                        )}
                      >
                        <Icon strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="p-3 border-t border-[#ECECE6] space-y-2 bg-[#FAFAF7]">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (typeof window !== "undefined") {
                    window.dispatchEvent(new CustomEvent("sellora:trigger-install"));
                  }
                }}
                className="w-full min-h-[44px] flex items-center justify-between px-3 text-xs font-semibold text-[#1A1A1A] bg-[#FEF9C3] hover:bg-[#eab308] border border-[#FEF08A] rounded-xl transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Smartphone strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
                  <span>{t.common.installApp}</span>
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-[#1A1A1A]">
                  PWA
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (typeof window !== "undefined") {
                    window.dispatchEvent(new CustomEvent("sellora:replay-splash"));
                  }
                }}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3 text-xs font-medium text-[#5F6368] hover:text-[#1A1A1A] hover:bg-white rounded-xl transition-colors cursor-pointer"
              >
                <RotateCw strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
                <span>{t.common.replayIntro}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  logout();
                }}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3 text-xs font-semibold text-[#B91C1C] bg-[#FEE2E2]/70 hover:bg-[#FEE2E2] rounded-xl transition-colors cursor-pointer"
              >
                <LogOut strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
                <span>{t.common.signOut}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
