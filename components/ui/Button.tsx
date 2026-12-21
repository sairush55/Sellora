import React, { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "accent" | "dark" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-all duration-150 rounded-xl select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] cursor-pointer";

    const variantStyles = {
      primary:
        "bg-[#2563EB] text-white font-bold hover:bg-[#1D4ED8] shadow-accent border border-[#2563EB]",
      accent:
        "bg-[#2563EB] text-white font-bold hover:bg-[#1D4ED8] shadow-accent border border-[#2563EB]",
      secondary:
        "border border-[#E2E8F0] text-[#0F172A] bg-white hover:bg-[#F8FAFC] hover:border-[#CBD5E1] shadow-subtle",
      outline:
        "border border-[#E2E8F0] text-[#0F172A] bg-white hover:bg-[#F8FAFC] hover:border-[#CBD5E1] shadow-subtle",
      ghost:
        "text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]",
      dark:
        "bg-[#0F172A] text-white hover:bg-[#1E293B] shadow-subtle border border-[#0F172A]",
      danger:
        "bg-[#DC2626] text-white hover:bg-red-700 shadow-subtle border border-[#DC2626]",
    };

    const sizeStyles = {
      sm: "text-xs sm:text-sm px-3.5 py-2 gap-1.5 min-h-[44px]",
      md: "text-sm px-4 py-2.5 gap-2 min-h-[44px]",
      lg: "text-base px-6 py-3 gap-2.5 min-h-[48px]",
      icon: "h-11 w-11 p-0",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        {...props}
      >
        {isLoading && (
          <svg
            aria-hidden="true"
            className="animate-spin -ml-0.5 mr-1.5 h-4 w-4 text-current"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
