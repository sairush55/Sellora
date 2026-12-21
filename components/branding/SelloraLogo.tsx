import React, { useId } from "react";

interface SelloraLogoProps {
  className?: string;
  showTagline?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
  iconOnly?: boolean;
}

export function SelloraLogo({
  className = "",
  showTagline = true,
  size = "md",
  iconOnly = false,
}: SelloraLogoProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `sellora-cobalt-${uid}`;

  const iconSizeMap = {
    sm: "w-7 h-7",
    md: "w-9 h-9",
    lg: "w-11 h-11",
    xl: "w-14 h-14",
  };

  const textSizeMap = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
    xl: "text-3xl",
  };

  const taglineSizeMap = {
    sm: "text-[9px]",
    md: "text-[10px]",
    lg: "text-xs",
    xl: "text-xs",
  };

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Brand Mark: Midnight Cobalt Squircle + Two-Tone Folded Ledger S-Ribbon */}
      <div className={`relative flex-shrink-0 ${iconSizeMap[size]}`}>
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-[0_2px_8px_rgba(37,99,235,0.28)]"
          role={iconOnly ? "img" : undefined}
          aria-label={iconOnly ? "Sellora logo" : undefined}
          aria-hidden={iconOnly ? undefined : true}
        >
          <defs>
            <linearGradient id={gradId} x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="50%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>

          {/* Rounded Cobalt Squircle */}
          <rect x="2" y="2" width="36" height="36" rx="10" fill={`url(#${gradId})`} />
          <rect
            x="2.5"
            y="2.5"
            width="35"
            height="35"
            rx="9.5"
            stroke="#FFFFFF"
            strokeOpacity="0.18"
            strokeWidth="1"
          />

          {/* Lower Folded Ledger Ribbon */}
          <path
            d="M14 27.8H24A3.9 3.9 0 0 0 24 20H18.5"
            stroke="#DBEAFE"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Upper Folded Ledger Ribbon */}
          <path
            d="M26 12.2H16A3.9 3.9 0 0 0 16 20H21.5"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {!iconOnly && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-sans font-extrabold tracking-[-0.03em] ${textSizeMap[size]} text-[#0F172A]`}
          >
            Sellora
          </span>
          {showTagline && (
            <span
              className={`uppercase tracking-[0.14em] font-semibold text-[#475569] ${taglineSizeMap[size]} mt-1`}
            >
              Billing • Stock • Udhar
            </span>
          )}
        </div>
      )}
    </div>
  );
}
