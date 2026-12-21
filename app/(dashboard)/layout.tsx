"use client";

import React, { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { CommandSearch } from "@/components/layout/CommandSearch";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isSidebarHidden, setIsSidebarHidden] = useState(false);

  useEffect(() => {
    try {
      setIsSidebarHidden(localStorage.getItem("sellora_sidebar_hidden") === "true");
    } catch {}
  }, []);

  const toggleSidebarHidden = () => {
    setIsSidebarHidden((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("sellora_sidebar_hidden", String(next));
      } catch {}
      return next;
    });
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] antialiased">
        {/* Full-Width Top Header with Top-Left Menu Toggle & Brand */}
        <Header
          onMobileMenuToggle={() => setIsMobileMenuOpen(true)}
          onDesktopSidebarToggle={toggleSidebarHidden}
          isSidebarHidden={isSidebarHidden}
          onOpenSearch={() => setIsCommandOpen(true)}
        />

        {/* Mobile slide-over drawer & 4-item bottom tab bar */}
        <MobileNav
          isOpen={isMobileMenuOpen}
          onOpen={() => setIsMobileMenuOpen(true)}
          onClose={() => setIsMobileMenuOpen(false)}
        />

        {/* Ctrl+K Quick Command Search */}
        <CommandSearch
          isOpen={isCommandOpen}
          onOpen={() => setIsCommandOpen(true)}
          onClose={() => setIsCommandOpen(false)}
        />

        <div className="flex-1 flex min-w-0">
          {/* Desktop Menu Sidebar attached directly beneath the Top-Left Toggle */}
          {!isSidebarHidden && (
            <Sidebar className="hidden md:flex sticky top-16 h-[calc(100vh-4rem)] shrink-0" />
          )}

          <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24 md:pb-12">
            <div className={`${isSidebarHidden ? "max-w-[1440px]" : "max-w-[1200px]"} mx-auto space-y-6 transition-all duration-200`}>
              {children}
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
