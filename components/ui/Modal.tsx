"use client";

import React, { useEffect, ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  variant?: "center" | "drawer";
  size?: "sm" | "md" | "lg" | "xl";
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  variant = "center",
  size = "md",
  children,
  footer,
  className,
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClass = {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  }[size];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title || "Dialog"}
      className={cn(
        "fixed inset-0 z-50 flex bg-[#0F172A]/40 backdrop-blur-[2px]",
        variant === "drawer" ? "justify-end p-0" : "items-center justify-center p-4"
      )}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "bg-white border border-[#E2E8F0] text-[#0F172A] flex flex-col w-full shadow-card-hover overflow-hidden",
          variant === "drawer"
            ? "max-w-lg h-full rounded-none sm:rounded-l-[16px]"
            : cn("rounded-[16px] max-h-[90vh]", sizeClass),
          className
        )}
      >
        {(title || description) && (
          <div className="flex items-start justify-between gap-4 px-5 py-4 sm:px-6 border-b border-[#E2E8F0] shrink-0">
            <div className="min-w-0">
              {title && (
                <h2 className="text-lg font-bold text-[#0F172A] tracking-tight truncate">
                  {title}
                </h2>
              )}
              {description && (
                <p className="text-sm text-[#475569] mt-0.5 leading-snug">{description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="min-w-[44px] min-h-[44px] -mt-1.5 -mr-2 flex items-center justify-center rounded-xl text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer shrink-0"
            >
              <X strokeWidth={1.5} className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>

        {footer && (
          <div className="px-5 py-4 sm:px-6 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-wrap items-center justify-end gap-2.5 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
