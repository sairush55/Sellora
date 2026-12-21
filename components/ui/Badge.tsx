import React, { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "healthy" | "warning" | "critical" | "yellow" | "info" | "neutral" | "outline";
  dot?: boolean;
}

export function Badge({
  className,
  variant = "neutral",
  dot = false,
  children,
  ...props
}: BadgeProps) {
  const variantStyles = {
    healthy: "bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]",
    warning: "bg-[#FFEDD5] text-[#C2410C] border-[#FED7AA]",
    critical: "bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]",
    yellow: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
    info: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
    neutral: "bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]",
    outline: "border-[#E2E8F0] text-[#0F172A] bg-white",
  };

  const dotColors = {
    healthy: "bg-[#16A34A]",
    warning: "bg-[#EA580C]",
    critical: "bg-[#DC2626]",
    yellow: "bg-[#2563EB]",
    info: "bg-[#2563EB]",
    neutral: "bg-[#475569]",
    outline: "bg-[#475569]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border select-none transition-colors",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", dotColors[variant])}
        />
      )}
      {children}
    </span>
  );
}
