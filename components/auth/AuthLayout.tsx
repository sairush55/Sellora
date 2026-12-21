import React, { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
  footerTagLeft?: string;
  footerTagRight?: string;
}

export function AuthLayout({
  children,
  footerTagLeft = "SELLORA Terminal Auth",
  footerTagRight = "Local Browser Auth",
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col justify-between py-6 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="hidden sm:block sm:h-2" />

      <div className="w-full max-w-[460px] mx-auto">
        <div className="bg-white rounded-[16px] border border-[#E2E8F0] shadow-card p-5 sm:p-7">
          {children}
        </div>
      </div>

      <div className="w-full max-w-[460px] mx-auto text-xs text-[#475569] flex items-center justify-between pt-4 pb-2 px-1">
        <span>{footerTagLeft}</span>
        <span>{footerTagRight}</span>
      </div>
    </div>
  );
}
