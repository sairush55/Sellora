import { Product, ProductInput } from "@/types/inventory";
import { productService } from "./productService";
import { categoryService } from "./categoryService";
import { supplierService } from "./supplierService";

export interface ParsedStockRow {
  rowIndex: number;
  name: string;
  sku: string;
  categoryName: string;
  sellingPrice: number;
  costPrice: number;
  stockQty: number;
  minStock: number;
  unit: string;
  supplierName: string;
  batchNumber?: string;
  expiryDate?: string;
  existingProductId?: string;
  action: "update" | "create" | "invalid";
  error?: string;
}

const SAMPLE_CSV = [
  "Name,SKU,Category,SellingPrice,CostPrice,Stock,MinStock,Unit,Supplier,Batch,ExpiryDate",
  "Aashirvaad Shudh Chakki Atta 10kg,ATT-10K-01,Staples & Grains,435,380,20,10,Bags,Apex FMCG Distributors,B-101,2027-06-30",
  "Tata Salt Vacuum 1kg,SLT-01K-02,Groceries,28,23,50,15,Pks,Apex FMCG Distributors,,",
].join("\n");

export function getSampleCsvContent(): string {
  return SAMPLE_CSV;
}

function splitDelimitedLine(line: string, delimiter: "," | "\t"): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function normalizeHeader(h: string): string {
  return h.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function parseDateSafe(raw: string): string | undefined {
  const clean = raw.trim();
  if (!clean) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean;
  const ddmmyyyy = clean.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (ddmmyyyy) {
    const dd = ddmmyyyy[1].padStart(2, "0");
    const mm = ddmmyyyy[2].padStart(2, "0");
    return `${ddmmyyyy[3]}-${mm}-${dd}`;
  }
  return undefined;
}

export const csvImportService = {
  parseStockText(shopId: string, rawText: string): ParsedStockRow[] {
    const lines = rawText
      .replace(/^\uFEFF/, "")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) return [];

    // Detect TSV (Excel paste) vs CSV
    const delimiter: "," | "\t" = lines[0].includes("\t") ? "\t" : ",";
    const firstCells = splitDelimitedLine(lines[0], delimiter).map(normalizeHeader);

    const hasHeader =
      firstCells.some((c) => c.includes("name") || c.includes("product") || c.includes("item")) ||
      firstCells.some((c) => c.includes("sku") || c.includes("price") || c.includes("stock"));

    const colIndex = {
      name: hasHeader ? firstCells.findIndex((c) => c.includes("name") || c.includes("product") || c === "item") : 0,
      sku: hasHeader ? firstCells.findIndex((c) => c.includes("sku") || c.includes("code") || c.includes("barcode")) : 1,
      category: hasHeader ? firstCells.findIndex((c) => c.includes("cat")) : 2,
      selling: hasHeader ? firstCells.findIndex((c) => c.includes("sell") || c === "mrp" || c === "price") : 3,
      cost: hasHeader ? firstCells.findIndex((c) => c.includes("cost") || c.includes("purchase") || c.includes("buy")) : 4,
      stock: hasHeader
        ? firstCells.findIndex(
            (c) => (c.includes("stock") && !c.includes("min")) || c.includes("qty") || c.includes("quantity")
          )
        : 5,
      minStock: hasHeader ? firstCells.findIndex((c) => c.includes("min")) : 6,
      unit: hasHeader ? firstCells.findIndex((c) => c.includes("unit") || c.includes("uom")) : 7,
      supplier: hasHeader ? firstCells.findIndex((c) => c.includes("sup")) : 8,
      batch: hasHeader ? firstCells.findIndex((c) => c.includes("batch") || c.includes("lot")) : 9,
      expiry: hasHeader ? firstCells.findIndex((c) => c.includes("exp")) : 10,
    };

    const startIdx = hasHeader ? 1 : 0;
    const existingProducts = productService.getProducts(shopId);
    const bySku = new Map<string, Product>();
    const byName = new Map<string, Product>();
    for (const p of existingProducts) {
      bySku.set(p.sku.toUpperCase(), p);
      byName.set(p.name.trim().toLowerCase(), p);
    }

    const rows: ParsedStockRow[] = [];
    for (let i = startIdx; i < lines.length; i++) {
      const cells = splitDelimitedLine(lines[i], delimiter);
      const get = (idx: number) => (idx >= 0 && idx < cells.length ? cells[idx].trim() : "");

      const name = get(colIndex.name >= 0 ? colIndex.name : 0);
      const rawSku = get(colIndex.sku);
      const sku = rawSku
        ? rawSku.toUpperCase()
        : name
            .replace(/[^A-Za-z0-9]/g, "")
            .slice(0, 6)
            .toUpperCase() + `-${i}`;

      const sellingPrice = Math.max(0, Number(get(colIndex.selling).replace(/[^0-9.]/g, "")) || 0);
      const costPrice = Math.max(0, Number(get(colIndex.cost).replace(/[^0-9.]/g, "")) || 0);
      const stockQty = Math.max(0, Math.round(Number(get(colIndex.stock).replace(/[^0-9.-]/g, "")) || 0));
      const minStock = Math.max(1, Math.round(Number(get(colIndex.minStock).replace(/[^0-9]/g, "")) || 10));
      const unit = get(colIndex.unit) || "Pcs";
      const categoryName = get(colIndex.category) || "Groceries";
      const supplierName = get(colIndex.supplier) || "";
      const batchNumber = get(colIndex.batch) || undefined;
      const expiryDate = parseDateSafe(get(colIndex.expiry));

      const matched = bySku.get(sku) || (name ? byName.get(name.toLowerCase()) : undefined);

      let action: ParsedStockRow["action"] = matched ? "update" : "create";
      let error: string | undefined;

      if (!name) {
        action = "invalid";
        error = "Missing product name";
      } else if (sellingPrice <= 0) {
        action = "invalid";
        error = "Selling price must be > ₹0";
      }

      rows.push({
        rowIndex: i + 1,
        name,
        sku,
        categoryName,
        sellingPrice,
        costPrice,
        stockQty,
        minStock,
        unit,
        supplierName,
        batchNumber,
        expiryDate,
        existingProductId: matched?.id,
        action,
        error,
      });
    }

    return rows;
  },

  commitImport(
    shopId: string,
    rows: ParsedStockRow[]
  ): { created: number; updated: number; skipped: number } {
    const validRows = rows.filter((r) => r.action !== "invalid");
    let created = 0;
    let updated = 0;
    const skipped = rows.length - validRows.length;

    let categories = categoryService.getCategories(shopId);
    let suppliers = supplierService.getSuppliers(shopId);

    for (const row of validRows) {
      let cat = categories.find(
        (c) => c.name.toLowerCase() === row.categoryName.toLowerCase()
      );
      if (!cat) {
        const res = categoryService.createCategory(shopId, {
          name: row.categoryName || "Groceries",
        });
        if (res.category) {
          cat = res.category;
          categories = categoryService.getCategories(shopId);
        }
      }

      let sup = row.supplierName
        ? suppliers.find((s) => s.name.toLowerCase() === row.supplierName.toLowerCase())
        : undefined;
      if (!sup && row.supplierName) {
        const res = supplierService.createSupplier(shopId, {
          name: row.supplierName,
          phone: "Not listed",
          email: "",
          address: "",
          leadTime: 2,
          minOrderQuantity: 10,
        });
        if (res.supplier) {
          sup = res.supplier;
          suppliers = supplierService.getSuppliers(shopId);
        }
      }

      if (row.action === "update" && row.existingProductId) {
        const existing = productService.getProductById(shopId, row.existingProductId);
        if (existing) {
          if (row.stockQty > 0 || row.batchNumber || row.expiryDate) {
            productService.addStockWithBatch(shopId, existing.id, row.stockQty, {
              batchNumber: row.batchNumber,
              expiryDate: row.expiryDate,
              costPrice: row.costPrice > 0 ? row.costPrice : existing.costPrice,
            });
          }
          productService.updateProduct(shopId, existing.id, {
            sellingPrice: row.sellingPrice,
            costPrice: row.costPrice > 0 ? row.costPrice : existing.costPrice,
            minStock: row.minStock,
          });
          updated++;
        }
      } else if (row.action === "create") {
        const input: ProductInput = {
          name: row.name,
          sku: row.sku,
          categoryId: cat?.id || categories[0]?.id || "general",
          sellingPrice: row.sellingPrice,
          costPrice: row.costPrice,
          openingStock: row.stockQty,
          currentStock: row.stockQty,
          minStock: row.minStock,
          supplierId: sup?.id || suppliers[0]?.id,
          supplierLeadTime: sup?.leadTime || 2,
          minOrderQuantity: sup?.minOrderQuantity || 10,
          unit: row.unit,
          batchNumber: row.batchNumber,
          expiryDate: row.expiryDate,
        };
        const res = productService.createProduct(shopId, input);
        if (res.product) created++;
      }
    }

    return { created, updated, skipped };
  },
};
