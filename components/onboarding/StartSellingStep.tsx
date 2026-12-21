"use client";

import React from "react";
import { Button } from "../ui/Button";
import { useShop } from "@/hooks/useShop";
import { CheckCircle2, ArrowRight } from "lucide-react";

interface StartSellingStepProps {
  onComplete: () => void;
}

export function StartSellingStep({ onComplete }: StartSellingStepProps) {
  const { shop } = useShop();

  return (
    <div className="space-y-6 text-center py-4">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] shadow-subtle">
        <CheckCircle2 strokeWidth={1.5} className="w-8 h-8" />
      </div>

      <div>
        <h3 className="text-xl font-bold text-[#0F172A]">
          Your Store is Ready
        </h3>
        <p className="mt-1.5 text-sm text-[#475569] max-w-md mx-auto">
          SELLORA has initialized your billing counter, stock list, and low-stock alerts.
        </p>
      </div>

      <div className="max-w-md mx-auto rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-left space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#475569]">Store Name:</span>
          <span className="font-bold text-[#0F172A]">{shop.name}</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#475569]">Proprietor:</span>
          <span className="font-bold text-[#0F172A]">{shop.ownerName}</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#475569]">Terminal Currency:</span>
          <span className="font-mono font-bold text-[#0F172A]">₹ INR</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#475569]">Timezone:</span>
          <span className="font-mono text-[#475569]">{shop.timezone}</span>
        </div>
      </div>

      <div className="pt-2">
        <Button onClick={onComplete} variant="primary" size="lg" className="w-full max-w-md">
          Launch SELLORA Dashboard
          <ArrowRight strokeWidth={1.5} className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
