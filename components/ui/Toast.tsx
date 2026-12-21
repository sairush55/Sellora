"use client";

import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

export type ToastVariant = "success" | "error" | "info";

interface ToastItem {
  id: string;
  message: string;
  detail?: string;
  variant: ToastVariant;
}

interface ToastContextType {
  showToast: (message: string, options?: { detail?: string; variant?: ToastVariant; duration?: number }) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (
      message: string,
      options?: { detail?: string; variant?: ToastVariant; duration?: number }
    ) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const variant = options?.variant || "success";
      const duration = options?.duration ?? 3500;

      setToasts((prev) => [...prev.slice(-2), { id, message, detail: options?.detail, variant }]);

      setTimeout(() => {
        dismiss(id);
      }, duration);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Accessible Floating Toast Container (Top-right so bottom Receipt & sticky Pay bars stay clear) */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed top-[72px] sm:top-5 right-4 left-4 sm:left-auto z-[9000] flex flex-col gap-2 sm:w-88 pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex items-start gap-3 rounded-[16px] border border-[#E2E8F0] bg-white p-4 shadow-card-hover text-[#0F172A] transition-all duration-150"
          >
            <div
              aria-hidden="true"
              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                toast.variant === "error"
                  ? "bg-[#FEE2E2] text-[#DC2626]"
                  : toast.variant === "info"
                  ? "bg-[#EFF6FF] text-[#1D4ED8]"
                  : "bg-[#DCFCE7] text-[#16A34A]"
              }`}
            >
              {toast.variant === "error" ? (
                <AlertCircle strokeWidth={1.5} className="w-4 h-4" />
              ) : (
                <CheckCircle2 strokeWidth={1.5} className="w-4 h-4" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-[#0F172A] leading-snug">{toast.message}</p>
              {toast.detail && (
                <p className="mt-0.5 text-xs text-[#475569] leading-snug">{toast.detail}</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Close notification"
              className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-xl text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
            >
              <X strokeWidth={1.5} className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextType {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      showToast: () => {},
    };
  }
  return ctx;
}
