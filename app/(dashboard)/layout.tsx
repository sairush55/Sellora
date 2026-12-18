"use client";

import React, { useState } from "react";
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

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex bg-[#FAFAF7] text-[#1A1A1A] antialiased">
        {/* Desktop Sidebar */}
        <Sidebar className="hidden md:flex sticky top-0 shrink-0" />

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

        <div className="flex-1 flex flex-col min-w-0">
          <Header
            onMobileMenuToggle={() => setIsMobileMenuOpen(true)}
            onOpenSearch={() => setIsCommandOpen(true)}
          />

          <main className="flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 pb-24 md:pb-10 w-full min-w-0">
            <div className="max-w-7xl mx-auto space-y-6">{children}</div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
