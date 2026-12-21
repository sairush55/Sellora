"use client";

import React, { useState } from "react";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { Truck, ArrowRight } from "lucide-react";
import { supplierService } from "@/services/supplierService";
import { useShop } from "@/hooks/useShop";

interface ConfigureSuppliersStepProps {
  onNext: () => void;
  onSkip: () => void;
}

export function ConfigureSuppliersStep({ onNext, onSkip }: ConfigureSuppliersStepProps) {
  const { shop } = useShop();
  const shopId = shop?.id || "shop-ravi-stores";
  const [suppliers] = useState(() => supplierService.getSuppliers(shopId));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-bold text-zinc-900">
            Set Up Your Primary Vendors & Distributors
          </h4>
          <p className="text-xs text-zinc-500">
            SELLORA matches stock depletion rates to vendor lead times to trigger auto-reorders.
          </p>
        </div>
        <Badge variant="healthy" dot>
          {suppliers.length} active vendors
        </Badge>
      </div>

      <div className="space-y-2.5">
        {suppliers.map((s) => (
          <div
            key={s.id}
            className="flex items-center justify-between p-3.5 rounded-lg border border-zinc-200/80 bg-white hover:border-zinc-300 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#0F172A]">
                <Truck strokeWidth={1.5} className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#0F172A]">{s.name}</p>
                <p className="text-xs text-[#475569]">
                  Phone: {s.phone} • {s.email}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs font-mono text-[#475569] bg-[#F8FAFC] px-2.5 py-1 rounded-lg border border-[#E2E8F0]">
                Lead: {s.leadTime} {s.leadTime === 1 ? "day" : "days"}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={onSkip}
          className="min-h-[44px] px-3 text-sm font-medium text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
        >
          Skip for now
        </button>

        <Button onClick={onNext} variant="primary" size="md">
          Proceed to Ready Confirmation
          <ArrowRight className="w-4 h-4 ml-1.5" />
        </Button>
      </div>
    </div>
  );
}
