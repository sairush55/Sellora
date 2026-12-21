"use client";

import React, { useState, useRef, useEffect, ReactNode } from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DropdownItem {
  value: string;
  label: string;
  description?: string;
  icon?: ReactNode;
}

export interface DropdownProps {
  items: DropdownItem[];
  value?: string;
  onSelect: (value: string) => void;
  placeholder?: string;
  label?: string;
  align?: "left" | "right";
  className?: string;
}

export function Dropdown({
  items,
  value,
  onSelect,
  placeholder = "Select option",
  label,
  align = "left",
  className,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const selected = items.find((i) => i.value === value);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div ref={wrapRef} className={cn("relative inline-block w-full sm:w-auto", className)}>
      {label && (
        <span className="block text-xs font-bold text-[#0F172A] uppercase tracking-wider mb-1.5">
          {label}
        </span>
      )}
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((p) => !p)}
        className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-sm font-medium text-[#0F172A] inline-flex items-center justify-between gap-2 shadow-subtle transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 truncate">
          {selected?.icon}
          <span className="truncate">{selected ? selected.label : placeholder}</span>
        </span>
        <ChevronDown
          strokeWidth={1.5}
          aria-hidden="true"
          className={cn("w-4 h-4 text-[#475569] shrink-0 transition-transform duration-150", open && "rotate-180")}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={cn(
            "absolute z-40 mt-1.5 min-w-[200px] w-full rounded-[16px] border border-[#E2E8F0] bg-white shadow-dropdown p-1.5 space-y-0.5 max-h-64 overflow-y-auto",
            align === "right" ? "right-0" : "left-0"
          )}
        >
          {items.map((item) => {
            const isSelected = item.value === value;
            return (
              <button
                key={item.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onSelect(item.value);
                  setOpen(false);
                }}
                className={cn(
                  "w-full min-h-[44px] px-3 py-2 rounded-xl text-left text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer",
                  isSelected
                    ? "bg-[#EFF6FF] text-[#1D4ED8] font-bold"
                    : "text-[#0F172A] hover:bg-[#F8FAFC] font-medium"
                )}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {item.icon}
                  <div className="min-w-0">
                    <p className="truncate">{item.label}</p>
                    {item.description && (
                      <p className="text-xs text-[#475569] truncate font-normal">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
                {isSelected && <Check strokeWidth={1.5} className="w-4 h-4 text-[#2563EB] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
