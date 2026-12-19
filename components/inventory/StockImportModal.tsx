"use client";

import React, { useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  csvImportService,
  getSampleCsvContent,
  ParsedStockRow,
} from "@/services/csvImportService";
import { formatINR } from "@/lib/utils";
import {
  X,
  UploadCloud,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

interface StockImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  shopId: string;
  onImportDone: (summary: { created: number; updated: number; skipped: number }) => void;
}

export function StockImportModal({
  isOpen,
  onClose,
  shopId,
  onImportDone,
}: StockImportModalProps) {
  const [rawText, setRawText] = useState("");
  const [parsedRows, setParsedRows] = useState<ParsedStockRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleClose = () => {
    setRawText("");
    setParsedRows([]);
    setError(null);
    onClose();
  };

  const handleParse = (text: string) => {
    setError(null);
    setRawText(text);
    if (!text.trim()) {
      setParsedRows([]);
      return;
    }
    const rows = csvImportService.parseStockText(shopId, text);
    if (rows.length === 0) {
      setError("No product rows detected. Download the template or paste CSV/Excel rows.");
    }
    setParsedRows(rows);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.toLowerCase();
    if (ext.endsWith(".xlsx") || ext.endsWith(".xls")) {
      setError(
        "Tip: In Excel, save as CSV (.csv) or copy-paste cells directly into the box below."
      );
      return;
    }
    const text = await file.text();
    handleParse(text);
  };

  const handleDownloadTemplate = () => {
    const blob = new Blob([getSampleCsvContent()], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sellora-stock-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCommit = () => {
    const summary = csvImportService.commitImport(shopId, parsedRows);
    onImportDone(summary);
    handleClose();
  };

  const createCount = parsedRows.filter((r) => r.action === "create").length;
  const updateCount = parsedRows.filter((r) => r.action === "update").length;
  const invalidCount = parsedRows.filter((r) => r.action === "invalid").length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Import stock from CSV or Excel copy-paste"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 overflow-y-auto"
    >
      <Card className="max-w-3xl w-full my-8 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#ECECE6] bg-[#FAFAF7]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#eab308] text-[#1A1A1A] flex items-center justify-center">
              <FileSpreadsheet strokeWidth={1.5} className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1A1A1A]">
                CSV / Excel Stock Import
              </h2>
              <p className="text-xs text-[#5F6368]">
                Upload a `.csv` / `.tsv` file or paste rows straight from Excel or Google Sheets
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close import dialog"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#5F6368] hover:text-[#1A1A1A] cursor-pointer"
          >
            <X strokeWidth={1.5} className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept=".csv,.tsv,.txt"
                onChange={handleFileChange}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileRef.current?.click()}
              >
                <UploadCloud strokeWidth={1.5} className="w-4 h-4" />
                <span>Choose CSV / TSV File</span>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleDownloadTemplate}
              >
                <Download strokeWidth={1.5} className="w-4 h-4" />
                <span>Download Sample CSV</span>
              </Button>
            </div>

            {parsedRows.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="healthy">{createCount} New</Badge>
                <Badge variant="yellow">{updateCount} Update</Badge>
                {invalidCount > 0 && <Badge variant="critical">{invalidCount} Invalid</Badge>}
              </div>
            )}
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#FFEDD5] border border-[#FED7AA] text-xs font-medium text-[#C2410C] flex items-center gap-2">
              <AlertCircle strokeWidth={1.5} className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
              Or paste Excel / Google Sheets table here
            </label>
            <textarea
              rows={5}
              value={rawText}
              onChange={(e) => handleParse(e.target.value)}
              placeholder={"Name\tSKU\tCategory\tSellingPrice\tCostPrice\tStock\tUnit\nTata Salt 1kg\tSLT-01K-02\tGroceries\t28\t23\t40\tPks"}
              className="w-full p-3 rounded-xl border border-[#ECECE6] bg-[#FAFAF7] focus:bg-white text-xs font-mono text-[#1A1A1A] focus:outline-none"
            />
          </div>

          {parsedRows.length > 0 && (
            <div className="border border-[#ECECE6] rounded-xl overflow-hidden">
              <div className="max-h-60 overflow-y-auto overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAFAF7] border-b border-[#ECECE6] text-[11px] uppercase text-[#5F6368]">
                    <tr>
                      <th className="py-2 px-3">Status</th>
                      <th className="py-2 px-3">Product</th>
                      <th className="py-2 px-3">SKU</th>
                      <th className="py-2 px-3 text-right">Sell</th>
                      <th className="py-2 px-3 text-right">Cost</th>
                      <th className="py-2 px-3 text-center">Qty</th>
                      <th className="py-2 px-3">Batch / Expiry</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECECE6]">
                    {parsedRows.map((r) => (
                      <tr key={r.rowIndex}>
                        <td className="py-2 px-3">
                          {r.action === "create" && <Badge variant="healthy">New</Badge>}
                          {r.action === "update" && <Badge variant="yellow">Add Stock</Badge>}
                          {r.action === "invalid" && (
                            <Badge variant="critical">{r.error || "Invalid"}</Badge>
                          )}
                        </td>
                        <td className="py-2 px-3 font-medium text-[#1A1A1A]">{r.name || "—"}</td>
                        <td className="py-2 px-3 font-mono text-[#5F6368]">{r.sku}</td>
                        <td className="py-2 px-3 text-right tabular-nums">{formatINR(r.sellingPrice)}</td>
                        <td className="py-2 px-3 text-right tabular-nums">{formatINR(r.costPrice)}</td>
                        <td className="py-2 px-3 text-center tabular-nums">
                          +{r.stockQty} {r.unit}
                        </td>
                        <td className="py-2 px-3 text-[11px] font-mono text-[#5F6368]">
                          {r.batchNumber || r.expiryDate
                            ? `${r.batchNumber || "-"} • ${r.expiryDate || "-"}`
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-[#FAFAF7] border-t border-[#ECECE6] flex items-center justify-end gap-3">
          <Button type="button" variant="outline" size="sm" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={createCount + updateCount === 0}
            onClick={handleCommit}
          >
            <CheckCircle2 strokeWidth={1.5} className="w-4 h-4" />
            <span>Import {createCount + updateCount} Products</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
