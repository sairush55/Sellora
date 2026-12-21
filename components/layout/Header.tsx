"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import { useShop } from "@/hooks/useShop";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { SelloraLogo } from "@/components/branding/SelloraLogo";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { stockIntelligenceService } from "@/services/stockIntelligenceService";
import {
  Search,
  Bell,
  ChevronDown,
  LogOut,
  Store,
  Menu,
  Plus,
  RotateCw,
  Smartphone,
} from "lucide-react";

interface HeaderProps {
  onMobileMenuToggle?: () => void;
  onDesktopSidebarToggle?: () => void;
  isSidebarHidden?: boolean;
  onOpenSearch?: () => void;
}

export function Header({
  onMobileMenuToggle,
  onDesktopSidebarToggle,
  isSidebarHidden = false,
  onOpenSearch,
}: HeaderProps) {
  const { shop } = useShop();
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (userRef.current && !userRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const shopId = shop?.id || "shop-1";
  const merchantName = shop?.ownerName || user?.name || "Merchant";
  const merchantEmail = shop?.email || user?.email || "";

  const notifications = useMemo(() => {
    const list: Array<{
      id: string;
      title: string;
      message: string;
      type: "critical" | "warning" | "healthy";
    }> = [];

    try {
      const recs = stockIntelligenceService.getRecommendations(shopId);
      const criticals = recs.filter(
        (r) => r.stockStatus === "CRITICAL" || r.stockStatus === "OUT_OF_STOCK"
      );
      const warnings = recs.filter((r) => r.stockStatus === "LOW");

      if (criticals.length > 0) {
        list.push({
          id: `notif-crit-${criticals[0].productId}`,
          title: "Out or critical stock",
          message: `${criticals[0].productName} (${criticals[0].currentStock} ${criticals[0].unit} left)`,
          type: "critical",
        });
      }

      if (warnings.length > 0) {
        list.push({
          id: `notif-warn-${warnings[0].productId}`,
          title: "Reorder soon",
          message: `${warnings[0].productName} is at or below reorder point (${warnings[0].reorderPoint})`,
          type: "warning",
        });
      }

      if (list.length === 0) {
        list.push({
          id: "notif-ok",
          title: "All stocked items healthy",
          message: "No immediate low-stock alerts in this shop.",
          type: "healthy",
        });
      }
    } catch {
      list.push({
        id: "notif-ok",
        title: "Shop active",
        message: "Stock checks ready.",
        type: "healthy",
      });
    }

    return list;
  }, [shopId]);

  const alertCount = notifications.filter((n) => n.type !== "healthy").length;

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-[#E2E8F0] bg-[#F8FAFC]/90 backdrop-blur-md px-2.5 sm:px-5 lg:px-6 shrink-0">
      <div className="w-full h-full flex items-center justify-between gap-2 sm:gap-3">
      {/* Left: Top-Left Menu Toggle + Unified Brand Logo + Quick Search */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={() => {
            if (typeof window !== "undefined" && window.innerWidth >= 768) {
              onDesktopSidebarToggle?.();
            } else {
              onMobileMenuToggle?.();
            }
          }}
          aria-label={isSidebarHidden ? "Show menu" : "Hide menu"}
          title={isSidebarHidden ? "Show menu" : "Hide menu"}
          aria-expanded={!isSidebarHidden}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#0F172A] hover:bg-white border border-transparent hover:border-[#E2E8F0] transition-colors cursor-pointer shrink-0"
        >
          <Menu strokeWidth={1.5} className="w-5 h-5" aria-hidden="true" />
        </button>

        <Link
          href="/dashboard"
          className="inline-flex items-center min-h-[44px] shrink-0 overflow-hidden mr-1 sm:mr-2"
          aria-label="SELLORA dashboard"
        >
          <SelloraLogo size="sm" showTagline={false} iconOnly className="sm:hidden" />
          <SelloraLogo size="sm" showTagline={false} className="hidden sm:flex" />
        </Link>

        {/* Command Search Trigger */}
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Quick search pages and products (Ctrl+K)"
          className="hidden sm:flex min-w-0 flex-1 max-w-xs lg:max-w-sm items-center justify-between gap-2 h-11 px-3.5 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] text-sm text-[#475569] transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2 min-w-0 flex-1">
            <Search strokeWidth={1.5} className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.common.searchPlaceholder}</span>
          </span>
          <kbd className="hidden lg:inline-block px-2 py-0.5 text-[11px] font-medium text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] rounded-md shrink-0">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* Right: Language Switcher, Search Icon (>=400px), + New Bill, Bell, User Menu */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <LanguageSwitcher compact className="hidden sm:inline-flex" />

        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search (Ctrl+K)"
          className="hidden min-[400px]:flex sm:hidden min-w-[44px] min-h-[44px] items-center justify-center rounded-xl bg-white border border-[#E2E8F0] text-[#0F172A] cursor-pointer"
        >
          <Search strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
        </button>

        <Link
          href="/sales/pos"
          className="min-h-[44px] px-2.5 sm:px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.98] text-sm font-bold text-white shadow-subtle inline-flex items-center gap-1.5 transition-all shrink-0"
        >
          <Plus strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">{t.common.newBill}</span>
          <span className="sm:hidden">{t.common.billShort}</span>
        </Link>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setShowNotifications((prev) => !prev)}
            aria-label="Stock alerts and notices"
            aria-expanded={showNotifications}
            className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] transition-colors cursor-pointer"
          >
            <Bell strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
            {alertCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#DC2626]"
              />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl border border-[#E2E8F0] bg-white shadow-card-hover p-2 z-50">
              <div className="px-3 py-2 border-b border-[#E2E8F0] flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                  Alerts
                </span>
                <Link
                  href="/inventory/stock-alerts"
                  onClick={() => setShowNotifications(false)}
                  className="text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  View all
                </Link>
              </div>
              <div className="divide-y divide-[#E2E8F0]/70 max-h-64 overflow-y-auto">
                {notifications.map((n) => (
                  <div key={n.id} className="p-3 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          n.type === "critical"
                            ? "bg-[#DC2626]"
                            : n.type === "warning"
                            ? "bg-[#EA580C]"
                            : "bg-[#16A34A]"
                        }`}
                      />
                      <p className="text-xs font-semibold text-[#0F172A]">{n.title}</p>
                    </div>
                    <p className="text-xs text-[#475569] pl-4">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Menu */}
        <div className="relative" ref={userRef}>
          <button
            type="button"
            onClick={() => setShowUserMenu((prev) => !prev)}
            aria-label="Shop account menu"
            aria-expanded={showUserMenu}
            className="min-h-[44px] px-2.5 sm:px-3 rounded-xl bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] flex items-center gap-2 transition-colors cursor-pointer"
          >
            <div className="w-7 h-7 rounded-lg bg-[#0F172A] text-white text-xs font-bold flex items-center justify-center shrink-0">
              {merchantName ? merchantName[0].toUpperCase() : "M"}
            </div>
            <span className="hidden lg:inline text-xs font-semibold text-[#0F172A] max-w-[110px] truncate">
              {merchantName}
            </span>
            <ChevronDown strokeWidth={1.5} className="w-4 h-4 text-[#475569]" aria-hidden="true" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-60 rounded-[16px] border border-[#E2E8F0] bg-white shadow-card-hover p-2 z-50 space-y-1">
              <div className="px-3 py-2 border-b border-[#E2E8F0]">
                <p className="text-sm font-bold text-[#0F172A] truncate">{shop?.name || "Your Shop"}</p>
                <p className="text-xs text-[#475569] truncate">{merchantEmail || merchantName}</p>
              </div>

              <Link
                href="/settings"
                onClick={() => setShowUserMenu(false)}
                className="min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-sm text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                <Store strokeWidth={1.5} className="w-4 h-4 text-[#475569]" aria-hidden="true" />
                <span>{t.common.shopSettings}</span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  setShowUserMenu(false);
                  window.dispatchEvent(new CustomEvent("sellora:trigger-install"));
                }}
                className="w-full min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-sm text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <Smartphone strokeWidth={1.5} className="w-4 h-4 text-[#475569]" aria-hidden="true" />
                <span>{t.common.installApp}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowUserMenu(false);
                  window.dispatchEvent(new CustomEvent("sellora:replay-splash"));
                }}
                className="w-full min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-sm text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <RotateCw strokeWidth={1.5} className="w-4 h-4 text-[#475569]" aria-hidden="true" />
                <span>{t.common.replayIntro}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowUserMenu(false);
                  logout();
                }}
                className="w-full min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-sm font-bold text-[#B91C1C] hover:bg-[#FEE2E2]/60 cursor-pointer"
              >
                <LogOut strokeWidth={1.5} className="w-4 h-4" aria-hidden="true" />
                <span>{t.common.signOut}</span>
              </button>
            </div>
          )}
        </div>
      </div>
      </div>
    </header>
  );
}
