"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { CustomerWithBalance } from "@/types/customer";
import { customerService } from "@/services/customerService";
import { getPhoneSearchDigits, isValidCustomerName, normalizeIndianPhone } from "@/lib/phone";
import { formatINR } from "@/lib/utils";
import {
  User,
  Phone,
  Lock,
  Plus,
  X,
  UserPlus,
  BookOpen,
  Loader2,
  CheckCircle2,
} from "lucide-react";

export interface PosCustomerSelection {
  mode: "walk_in" | "existing" | "new";
  customerId?: string;
  name: string;
  phone: string;
  pendingBalance: number;
  isValidForNormalBill: boolean;
  isValidForUdhar: boolean;
  validationError?: string;
}

interface PosCustomerSelectorProps {
  shopId: string;
  isOpen: boolean;
  isUdharMode: boolean;
  refreshTick: number;
  selection: PosCustomerSelection;
  onOpenChange: (open: boolean) => void;
  onSelectionChange: (next: PosCustomerSelection) => void;
}

export const EMPTY_WALK_IN_SELECTION: PosCustomerSelection = {
  mode: "walk_in",
  name: "Walk-in",
  phone: "",
  pendingBalance: 0,
  isValidForNormalBill: true,
  isValidForUdhar: false,
};

export function PosCustomerSelector({
  shopId,
  isOpen,
  isUdharMode,
  refreshTick,
  selection,
  onOpenChange,
  onSelectionChange,
}: PosCustomerSelectorProps) {
  const [customers, setCustomers] = useState<CustomerWithBalance[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [query, setQuery] = useState<string>("");
  const [newName, setNewName] = useState<string>("");
  const [isCreatingNew, setIsCreatingNew] = useState<boolean>(false);
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Sync reset when parent resets to walk-in (e.g., Clear Cart / New Bill)
  useEffect(() => {
    if (selection.mode === "walk_in" && selection.phone === "") {
      setQuery("");
      setNewName("");
      setIsCreatingNew(false);
    }
  }, [selection.mode, selection.phone]);

  // Load saved customers per shop
  useEffect(() => {
    setIsLoading(true);
    const list = customerService.getCustomersWithBalance(shopId);
    setCustomers(list);
    setIsLoading(false);
  }, [shopId, refreshTick]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const recentCustomers = useMemo(() => {
    return [...customers]
      .sort(
        (a, b) =>
          new Date(b.lastBilledAt || b.updatedAt).getTime() -
          new Date(a.lastBilledAt || a.updatedAt).getTime()
      )
      .slice(0, 5);
  }, [customers]);

  const matchingCustomers = useMemo(() => {
    const qText = query.trim().toLowerCase();
    const qDigits = getPhoneSearchDigits(query);
    if (!qText && !qDigits) {
      return recentCustomers;
    }
    return customers
      .filter((c) => {
        const nameMatch = qText ? c.name.toLowerCase().includes(qText) : false;
        const phoneMatch = qDigits ? c.phone.includes(qDigits) : false;
        return nameMatch || phoneMatch;
      })
      .slice(0, 6);
  }, [customers, recentCustomers, query]);

  const phoneNorm = useMemo(() => normalizeIndianPhone(query), [query]);

  // Show "+ New customer: <number>" row whenever typed input is not already saved
  const newCustomerOptionDigits = useMemo(() => {
    const searchDigits = getPhoneSearchDigits(query);
    if (!searchDigits) return "";
    const exactExists = phoneNorm.isValid && customers.some((c) => c.phone === phoneNorm.digits);
    if (exactExists) return "";
    return phoneNorm.isValid ? phoneNorm.digits : searchDigits;
  }, [query, phoneNorm, customers]);

  const dropdownItems = useMemo(() => {
    const rows: Array<
      | { type: "customer"; customer: CustomerWithBalance }
      | { type: "new"; phoneText: string }
    > = matchingCustomers.map((customer) => ({ type: "customer", customer }));
    if (newCustomerOptionDigits) {
      rows.push({ type: "new", phoneText: newCustomerOptionDigits });
    }
    return rows;
  }, [matchingCustomers, newCustomerOptionDigits]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, dropdownItems.length]);

  const selectSavedCustomer = (cust: CustomerWithBalance) => {
    setQuery(cust.phone);
    setNewName(cust.name);
    setIsCreatingNew(false);
    setDropdownOpen(false);
    onSelectionChange({
      mode: "existing",
      customerId: cust.id,
      name: cust.name,
      phone: cust.phone,
      pendingBalance: cust.pendingBalance,
      isValidForNormalBill: true,
      isValidForUdhar: true,
    });
  };

  const evaluateDraftState = (
    rawPhoneVal: string,
    rawNameVal: string,
    creatingFlag: boolean
  ): PosCustomerSelection => {
    const trimmedPhone = rawPhoneVal.trim();
    const trimmedName = rawNameVal.trim();

    if (!trimmedPhone && !trimmedName) {
      return EMPTY_WALK_IN_SELECTION;
    }

    const norm = normalizeIndianPhone(trimmedPhone);
    if (!norm.isValid) {
      return {
        mode: "new",
        name: trimmedName,
        phone: trimmedPhone,
        pendingBalance: 0,
        isValidForNormalBill: false,
        isValidForUdhar: false,
        validationError: norm.error || "Enter a valid 10-digit Indian mobile number.",
      };
    }

    const nameValid = isValidCustomerName(trimmedName);
    const normalErr =
      trimmedName.length > 0 && !nameValid
        ? "Customer name must be at least 2 characters."
        : undefined;
    const udharErr = !nameValid
      ? "Enter customer name (at least 2 characters) for Udhar."
      : undefined;

    return {
      mode: creatingFlag || trimmedName ? "new" : "new",
      name: trimmedName,
      phone: norm.digits,
      pendingBalance: 0,
      isValidForNormalBill: !normalErr,
      isValidForUdhar: nameValid,
      validationError: isUdharMode ? udharErr : normalErr,
    };
  };

  // Re-evaluate validation error wording when switching to/from Udhar mode
  useEffect(() => {
    if (selection.mode === "new" && (query.trim() || newName.trim())) {
      onSelectionChange(evaluateDraftState(query, newName, isCreatingNew));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isUdharMode]);

  const handlePhoneInputChange = (val: string) => {
    setQuery(val);
    setDropdownOpen(true);

    // Clear locked existing customer if user modifies input
    const norm = normalizeIndianPhone(val);
    if (norm.isValid) {
      const exactMatch = customers.find((c) => c.phone === norm.digits);
      if (exactMatch) {
        selectSavedCustomer(exactMatch);
        return;
      }
    }

    onSelectionChange(evaluateDraftState(val, newName, isCreatingNew));
  };

  const handleNameInputChange = (val: string) => {
    setNewName(val);
    onSelectionChange(evaluateDraftState(query, val, true));
  };

  const handlePickNewCustomer = (digitsText: string) => {
    const cleanDigits = normalizeIndianPhone(digitsText).isValid
      ? normalizeIndianPhone(digitsText).digits
      : digitsText;
    setQuery(cleanDigits);
    setIsCreatingNew(true);
    setDropdownOpen(false);
    onSelectionChange(evaluateDraftState(cleanDigits, newName, true));
    setTimeout(() => nameInputRef.current?.focus(), 20);
  };

  const handleClearCustomer = (closePanel: boolean = false) => {
    setQuery("");
    setNewName("");
    setIsCreatingNew(false);
    setDropdownOpen(!closePanel);
    onSelectionChange(EMPTY_WALK_IN_SELECTION);
    if (closePanel && !isUdharMode) {
      onOpenChange(false);
    } else {
      onOpenChange(true);
      setTimeout(() => phoneInputRef.current?.focus(), 20);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!dropdownOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setDropdownOpen(true);
      return;
    }

    if (!dropdownOpen || dropdownItems.length === 0) {
      if (e.key === "Escape") setDropdownOpen(false);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % dropdownItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + dropdownItems.length) % dropdownItems.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const chosen = dropdownItems[activeIndex];
      if (!chosen) return;
      if (chosen.type === "customer") {
        selectSavedCustomer(chosen.customer);
      } else {
        handlePickNewCustomer(chosen.phoneText);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setDropdownOpen(false);
    }
  };

  // Collapsed header for optional normal bills
  if (!isOpen && !isUdharMode && selection.mode === "walk_in") {
    return (
      <div className="px-3.5 sm:px-4 py-2.5 bg-white border-b border-zinc-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-zinc-600 min-w-0">
          <User strokeWidth={1.5} className="w-4 h-4 text-zinc-400 shrink-0" />
          <span className="truncate">
            Customer: <strong className="text-zinc-900 font-semibold">Walk-in</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            onOpenChange(true);
            setTimeout(() => phoneInputRef.current?.focus(), 30);
          }}
          className="min-h-[44px] px-3 py-2 rounded-lg text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] border border-[#E2E8F0] hover:border-[#BFDBFE] inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          <Plus strokeWidth={1.75} className="w-3.5 h-3.5" />
          <span>Add customer</span>
        </button>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="p-3.5 sm:p-4 bg-white border-b border-zinc-100 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="pos-customer-phone"
          className="text-xs font-semibold text-zinc-800 flex items-center gap-1.5"
        >
          <User strokeWidth={1.5} className="w-3.5 h-3.5 text-zinc-500" />
          <span>{isUdharMode ? "Customer for Udhar (Required)" : "Customer (Optional)"}</span>
        </label>

        {!isUdharMode && (
          <button
            type="button"
            onClick={() => handleClearCustomer(true)}
            className="min-h-[44px] text-xs font-medium text-zinc-600 hover:text-zinc-900 px-2.5 rounded-lg hover:bg-zinc-100 cursor-pointer"
          >
            Use Walk-in
          </button>
        )}
      </div>

      {/* Saved Locked Customer View */}
      {selection.mode === "existing" ? (
        <div className="p-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-sm font-bold text-[#0F172A] truncate">{selection.name}</span>
                <span
                  title="Saved customer name cannot be edited from billing. Edit from the Udhar Ledger / Customers page."
                  className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-zinc-200/70 text-zinc-700"
                >
                  <Lock className="w-2.5 h-2.5" />
                  Locked
                </span>
              </div>
              <p className="text-xs font-mono text-zinc-600 mt-0.5">{selection.phone}</p>
            </div>

            <button
              type="button"
              onClick={() => handleClearCustomer(false)}
              className="min-h-[44px] px-3 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-700 cursor-pointer shrink-0"
            >
              Change
            </button>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-zinc-200/70 text-xs">
            <span className="text-zinc-500 inline-flex items-center gap-1">
              <BookOpen strokeWidth={1.5} className="w-3.5 h-3.5" />
              Pending Udhar balance:
            </span>
            <span
              className={`font-mono font-bold tabular-nums ${
                selection.pendingBalance > 0 ? "text-[#C2410C]" : "text-[#16A34A]"
              }`}
            >
              {formatINR(selection.pendingBalance)}
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {/* Quick Recent Customer Chips when field is empty */}
          {!query.trim() && recentCustomers.length > 0 && (
            <div className="space-y-1">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                Recent customers
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {recentCustomers.map((rc) => (
                  <button
                    key={rc.id}
                    type="button"
                    onClick={() => selectSavedCustomer(rc)}
                    className="min-h-[44px] px-3 py-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#2563EB] text-left transition-colors cursor-pointer"
                  >
                    <span className="block text-xs font-semibold text-[#0F172A] leading-tight">
                      {rc.name}
                    </span>
                    <span className="block text-[10px] font-mono text-zinc-500">
                      {rc.phone}
                      {rc.pendingBalance > 0 ? ` • Due ${formatINR(rc.pendingBalance)}` : ""}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 1. Primary Phone / Search Combobox */}
          <div className="relative">
            <Phone
              strokeWidth={1.5}
              className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              id="pos-customer-phone"
              ref={phoneInputRef}
              type="tel"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={dropdownOpen}
              aria-controls="pos-customer-listbox"
              aria-activedescendant={
                dropdownOpen && dropdownItems[activeIndex]
                  ? `pos-cust-opt-${activeIndex}`
                  : undefined
              }
              placeholder="Phone (WhatsApp)"
              value={query}
              maxLength={24}
              onFocus={() => setDropdownOpen(true)}
              onChange={(e) => handlePhoneInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full min-h-[44px] pl-9 pr-11 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/70 text-sm font-medium text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15 transition-all"
            />
            {query && (
              <button
                type="button"
                onClick={() => handleClearCustomer(false)}
                aria-label="Clear customer phone"
                className="absolute right-0.5 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* Autocomplete Dropdown */}
            {dropdownOpen && (
              <div
                id="pos-customer-listbox"
                role="listbox"
                className="absolute left-0 right-0 z-40 mt-1.5 rounded-xl border border-[#E2E8F0] bg-white shadow-lg max-h-64 overflow-y-auto divide-y divide-[#E2E8F0]"
              >
                {isLoading ? (
                  <div className="p-3.5 text-xs text-zinc-500 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />
                    <span>Loading saved customers...</span>
                  </div>
                ) : dropdownItems.length === 0 ? (
                  <div className="p-3.5 text-xs text-zinc-500">
                    {query.trim()
                      ? "No matching customers. Enter a 10-digit Indian mobile number to create one."
                      : "No saved customers in this shop yet. Type a 10-digit mobile number."}
                  </div>
                ) : (
                  dropdownItems.map((item, idx) => {
                    const isActive = idx === activeIndex;
                    if (item.type === "customer") {
                      const c = item.customer;
                      return (
                        <button
                          key={c.id}
                          id={`pos-cust-opt-${idx}`}
                          role="option"
                          aria-selected={isActive}
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => selectSavedCustomer(c)}
                          className={`w-full min-h-[44px] px-3 py-2.5 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            isActive ? "bg-[#EFF6FF]" : "hover:bg-[#F8FAFC]"
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-[#0F172A] truncate">
                              {c.name}
                            </p>
                            <p className="text-[11px] font-mono text-zinc-500">{c.phone}</p>
                          </div>
                          <span
                            className={`text-xs font-mono font-bold tabular-nums shrink-0 ${
                              c.pendingBalance > 0 ? "text-[#C2410C]" : "text-[#16A34A]"
                            }`}
                          >
                            {c.pendingBalance > 0 ? `Due ${formatINR(c.pendingBalance)}` : "₹0 due"}
                          </span>
                        </button>
                      );
                    }

                    return (
                      <button
                        key={`new-${item.phoneText}`}
                        id={`pos-cust-opt-${idx}`}
                        role="option"
                        aria-selected={isActive}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => handlePickNewCustomer(item.phoneText)}
                        className={`w-full min-h-[44px] px-3 py-2.5 text-left flex items-center gap-2 transition-colors cursor-pointer ${
                          isActive ? "bg-[#EFF6FF]" : "bg-[#EFF6FF]/40 hover:bg-[#EFF6FF]"
                        }`}
                      >
                        <UserPlus strokeWidth={1.75} className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                        <span className="text-xs sm:text-sm font-bold text-[#0F172A] truncate">
                          + New customer: {item.phoneText}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* 2. Name Field (Shown for new customer or when valid new phone entered) */}
          {(isCreatingNew || phoneNorm.isValid || selection.name.length > 0) && (
            <div className="space-y-1">
              <div className="relative">
                <User
                  strokeWidth={1.5}
                  className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <input
                  ref={nameInputRef}
                  type="text"
                  placeholder={
                    isUdharMode
                      ? "Customer name (required, min 2 chars)"
                      : "Customer name (optional, min 2 chars to save account)"
                  }
                  value={newName}
                  maxLength={80}
                  onChange={(e) => handleNameInputChange(e.target.value)}
                  className="w-full min-h-[44px] pl-9 pr-11 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/70 text-sm font-medium text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15 transition-all"
                />
                {newName && (
                  <button
                    type="button"
                    onClick={() => handleNameInputChange("")}
                    aria-label="Clear customer name"
                    className="absolute right-0.5 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-zinc-400 hover:text-zinc-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              {phoneNorm.isValid && isValidCustomerName(newName) && (
                <p className="text-[11px] font-medium text-[#16A34A] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Account will be created on save: {newName.trim()} ({phoneNorm.digits})
                  </span>
                </p>
              )}
            </div>
          )}

          {/* Inline validation hint */}
          {selection.validationError && (query.trim().length > 0 || isUdharMode) && (
            <p className="text-[11px] font-medium text-[#DC2626]">{selection.validationError}</p>
          )}
        </div>
      )}
    </div>
  );
}
