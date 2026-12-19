"use client";

import React, { useEffect, useState } from "react";
import { Product } from "@/types/inventory";
import { useShop } from "@/hooks/useShop";
import { encodeCode128B } from "@/lib/barcode";
import { formatINR } from "@/lib/utils";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { X, Printer, Barcode } from "lucide-react";

interface BarcodePrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  preselectedProduct?: Product | null;
}

export function BarcodePrintModal({
  isOpen,
  onClose,
  products,
  preselectedProduct,
}: BarcodePrintModalProps) {
  const { shop } = useShop();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [showPrice, setShowPrice] = useState(true);
  const [showShopName, setShowShopName] = useState(true);
  const [layoutMode, setLayoutMode] = useState<"grid" | "thermal">("grid");

  useEffect(() => {
    if (!isOpen) return;
    if (preselectedProduct) {
      setCounts({ [preselectedProduct.id]: 6 });
    } else if (products.length > 0) {
      const initial: Record<string, number> = {};
      products.slice(0, 6).forEach((p) => {
        initial[p.id] = 2;
      });
      setCounts(initial);
    }
  }, [isOpen, preselectedProduct, products]);

  if (!isOpen) return null;

  const selectedEntries = products
    .map((p) => ({ product: p, qty: counts[p.id] || 0 }))
    .filter((entry) => entry.qty > 0);

  const stickers: Product[] = [];
  for (const entry of selectedEntries) {
    for (let i = 0; i < Math.min(entry.qty, 60); i++) {
      stickers.push(entry.product);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Print barcode labels"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 overflow-y-auto print:static print:p-0 print:bg-white"
    >
      <Card className="max-w-4xl w-full my-8 overflow-hidden print:border-0 print:shadow-none print:my-0">
        {/* Header (hidden when printing) */}
        <div className="print:hidden flex items-center justify-between px-6 py-4 border-b border-[#ECECE6] bg-[#FAFAF7]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#eab308] text-[#1A1A1A] flex items-center justify-center">
              <Barcode strokeWidth={1.5} className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1A1A1A]">
                Barcode Label Sheet ({stickers.length} labels)
              </h2>
              <p className="text-xs text-[#5F6368]">
                Code-128 labels ready for thermal label printers or A4 sticker sheets
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close barcode printer"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5F6368] hover:text-[#1A1A1A] cursor-pointer"
          >
            <X strokeWidth={1.5} className="w-5 h-5" />
          </button>
        </div>

        {/* Controls (hidden when printing) */}
        <div className="print:hidden p-5 border-b border-[#ECECE6] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#1A1A1A]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPrice}
                  onChange={(e) => setShowPrice(e.target.checked)}
                  className="w-4 h-4 rounded"
                />
                <span>Show MRP / Price</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showShopName}
                  onChange={(e) => setShowShopName(e.target.checked)}
                  className="w-4 h-4 rounded"
                />
                <span>Show Shop Name</span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={layoutMode}
                onChange={(e) => setLayoutMode(e.target.value as "grid" | "thermal")}
                aria-label="Label layout mode"
                className="min-h-[40px] px-3 rounded-xl border border-[#ECECE6] bg-white text-xs font-medium text-[#1A1A1A]"
              >
                <option value="grid">A4 Sticker Grid (3 cols)</option>
                <option value="thermal">Thermal Roll (Single col)</option>
              </select>
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={stickers.length === 0}
                onClick={() => window.print()}
              >
                <Printer strokeWidth={1.5} className="w-4 h-4" />
                <span>Print Labels</span>
              </Button>
            </div>
          </div>

          {/* Product Quantity Selector */}
          <div className="max-h-40 overflow-y-auto border border-[#ECECE6] rounded-xl divide-y divide-[#ECECE6]">
            {products.map((p) => (
              <div
                key={p.id}
                className="px-3 py-2 flex items-center justify-between gap-3 text-xs bg-white"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#1A1A1A] truncate">{p.name}</p>
                  <p className="text-[11px] font-mono text-[#5F6368]">
                    {p.sku} • {formatINR(p.sellingPrice)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[11px] text-[#5F6368]">Copies:</span>
                  <input
                    type="number"
                    min="0"
                    max="60"
                    value={counts[p.id] || 0}
                    onChange={(e) =>
                      setCounts((prev) => ({
                        ...prev,
                        [p.id]: Math.max(0, Math.min(60, parseInt(e.target.value) || 0)),
                      }))
                    }
                    className="w-16 h-8 px-2 text-center font-mono font-semibold border border-[#ECECE6] rounded-lg"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Printable Label Grid */}
        <div className="p-6 max-h-[52vh] overflow-y-auto print:max-h-none print:overflow-visible print:p-2 bg-[#FAFAF7] print:bg-white">
          {stickers.length === 0 ? (
            <p className="text-center text-sm text-[#5F6368] py-8">
              Set copies &gt; 0 for at least one product to preview barcode stickers.
            </p>
          ) : (
            <div
              className={
                layoutMode === "thermal"
                  ? "flex flex-col items-center gap-3"
                  : "grid grid-cols-2 sm:grid-cols-3 gap-3 print:grid-cols-3"
              }
            >
              {stickers.map((prod, idx) => {
                const svgData = encodeCode128B(prod.sku || prod.name);
                return (
                  <div
                    key={`${prod.id}-${idx}`}
                    className={`rounded-xl border border-[#ECECE6] bg-white p-3 text-center space-y-1 break-inside-avoid ${
                      layoutMode === "thermal" ? "w-56" : "w-full"
                    }`}
                  >
                    {showShopName && (
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368] truncate">
                        {shop.name || "SELLORA"}
                      </p>
                    )}
                    <p className="text-xs font-bold text-[#1A1A1A] truncate">{prod.name}</p>
                    <div className="flex justify-center py-1">
                      <svg
                        viewBox={`0 0 ${svgData.totalWidth} 38`}
                        className="h-10 w-full max-w-[180px]"
                        role="img"
                        aria-label={`Barcode ${svgData.text}`}
                      >
                        <rect width={svgData.totalWidth} height={38} fill="#ffffff" />
                        {svgData.bars.map((bar, bIdx) => (
                          <rect
                            key={bIdx}
                            x={bar.x}
                            y={2}
                            width={bar.width}
                            height={34}
                            fill="#111111"
                          />
                        ))}
                      </svg>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono pt-0.5">
                      <span className="text-[#5F6368]">{svgData.text}</span>
                      {showPrice && (
                        <span className="font-bold text-[#1A1A1A]">
                          MRP {formatINR(prod.sellingPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
