export interface ExtractedInvoiceItem {
  name: string;
  sku?: string;
  quantity: number;
  unit: string;
  baseCostPrice: number;
  costPrice: number; // PURCHASE COST INCLUDING GST
  taxAmount?: number; // GST amount per unit
  taxRate?: number; // Effective GST % applied
  suggestedSellingPrice: number;
  hsn?: string;
  requiresReview?: boolean;
  reviewReason?: string;
}

export interface InvoiceFinancialSummary {
  subtotal: number;
  taxableAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
  grandTotal: number;
  isTaxInclusive: boolean;
  effectiveTaxRate?: number;
}

export interface PdfTextSpan {
  str: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  fontSize?: number;
}

export interface PdfCell {
  x: number;
  endX: number;
  centerX: number;
  text: string;
}

export interface PdfRow {
  page: number;
  y: number;
  cells: PdfCell[];
  lineText: string;
}

interface InternalItem extends ExtractedInvoiceItem {
  lineTaxTotal?: number;
  lineGstPct?: number;
  lineAmount?: number;
  lineTaxable?: number;
  lineSubtotal?: number;
  pendingLineGstPct?: number;
  twoNumTotalAmbiguous?: boolean;
}

export function normalizeUnit(unitStr: string): string {
  const u = (unitStr || "").toLowerCase().trim();
  if (!u) return "Units";
  if (
    u.includes("box") ||
    u.includes("ctn") ||
    u.includes("carton") ||
    u.includes("case") ||
    u.includes("crt") ||
    u === "cs" ||
    u === "cr"
  )
    return "Boxes";
  if (u.includes("pc") || u.includes("nos") || u.includes("piece") || u.includes("unit") || u === "no")
    return "Pcs";
  if (u.includes("kg") || u.includes("kilo") || u.includes("gm") || u.includes("gram")) return "Kg";
  if (u.includes("bag") || u.includes("sack")) return "Bags";
  if (
    u.includes("pkt") ||
    u.includes("pks") ||
    u.includes("pk") ||
    u.includes("pack") ||
    u.includes("pac") ||
    u.includes("pouch")
  )
    return "Pks";
  if (u.includes("ltr") || u.includes("liter") || u.includes("litre") || u.includes("ml"))
    return "Litres";
  if (u.includes("btl") || u.includes("bottle")) return "Bottles";
  if (u.includes("tin") || u.includes("can") || u.includes("jar")) return "Tins";
  if (u.includes("doz") || u.includes("dozen") || u === "dz") return "Dozen";
  return "Units";
}

export function parseNumeric(val: number | string | undefined | null): number {
  if (val === undefined || val === null) return 0;
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  const cleaned = String(val)
    .replace(/(?:rs\.?|inr|₹|\/\-)/gi, "")
    .replace(/%/g, "")
    .replace(/,/g, "")
    .trim();
  const m = cleaned.match(/-?\d+(?:\.\d+)?/);
  if (!m) return 0;
  const num = parseFloat(m[0]);
  return Number.isFinite(num) ? num : 0;
}

function parseQtyAndInlineUnit(raw: string): { qty: number; unit?: string } {
  const s = (raw || "").trim();
  if (!s) return { qty: 0 };
  const m = s.match(/^(\d+(?:,\d{3})*(?:\.\d+)?)\s*([a-zA-Z]{1,12})?$/);
  if (m) {
    return {
      qty: parseNumeric(m[1]),
      unit: m[2] || undefined,
    };
  }
  const mLoose = s.match(
    /(\d+(?:\.\d+)?)\s*(boxes|box|pcs|pc|nos|kg|kilo|bag|bags|pkt|pks|pk|pack|ltr|litre|btl|bottles|tin|can|doz|dz|crt|crtn|cartons?|cases?|cs|cr|units?)/i
  );
  if (mLoose) {
    return { qty: parseNumeric(mLoose[1]), unit: mLoose[2] };
  }
  return { qty: parseNumeric(s) };
}

function generateSkuFromName(name: string): string {
  const clean = name.replace(/[^a-zA-Z0-9\s]/g, "").trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length === 0) return `SKU-${Math.floor(100 + Math.random() * 900)}`;
  if (words.length === 1) {
    return `${words[0].slice(0, 4).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
  }
  const initials = words.slice(0, 3).map((w) => w[0].toUpperCase()).join("");
  return `${initials}-${Math.floor(100 + Math.random() * 900)}`;
}

/**
 * Reconstruct exact visual rows & tab-delimited columns from PDF coordinate spans.
 */
export function reconstructFromPdfPages(pages: PdfTextSpan[][]): {
  rawText: string;
  rows: PdfRow[];
} {
  const allRows: PdfRow[] = [];

  for (let pIdx = 0; pIdx < pages.length; pIdx++) {
    const spans = (pages[pIdx] || [])
      .filter((s) => s && typeof s.str === "string" && s.str.trim().length > 0)
      .map((s) => ({
        str: s.str,
        x: Number(s.x) || 0,
        y: Number(s.y) || 0,
        width: Number(s.width) || Math.max(4, s.str.length * 5),
        fontSize: Number(s.fontSize) || Number(s.height) || 10,
      }))
      .sort((a, b) => {
        if (Math.abs(b.y - a.y) > 2.5) return b.y - a.y;
        return a.x - b.x;
      });

    const grouped: Array<{ anchorY: number; spans: typeof spans }> = [];
    for (const sp of spans) {
      const rowTol = Math.max(3, Math.min(6, sp.fontSize * 0.45));
      const lastGroup = grouped[grouped.length - 1];
      if (lastGroup && Math.abs(lastGroup.anchorY - sp.y) <= rowTol) {
        lastGroup.spans.push(sp);
      } else {
        grouped.push({ anchorY: sp.y, spans: [sp] });
      }
    }

    for (const g of grouped) {
      g.spans.sort((a, b) => a.x - b.x);
      const cells: PdfCell[] = [];

      for (const sp of g.spans) {
        const text = sp.str.replace(/\s+/g, " ").trim();
        if (!text) continue;
        const spEnd = sp.x + sp.width;
        const prev = cells[cells.length - 1];

        if (!prev) {
          cells.push({
            x: sp.x,
            endX: spEnd,
            centerX: (sp.x + spEnd) / 2,
            text,
          });
          continue;
        }

        const gap = sp.x - prev.endX;
        const prevTrim = prev.text.trim();
        const fs = sp.fontSize || 10;
        const prevIsCurrencyPrefix = /^(?:₹|rs\.?|inr)$/i.test(prevTrim);
        const prevEndsNumericToken = /(?:^|\s)(?:₹|rs\.?|inr)?[\d,\.%\/\-]*\d%?$/.test(prevTrim);
        const nextIsPureNumericCol = /^(?:₹|rs\.?|inr)?\s*[\d,\.%\/\-]+$/i.test(text);
        const nextIsLargeNumOrPrice =
          /^(?:₹|rs\.?|inr)\s*\d/i.test(text) ||
          /^\d{1,3}(?:,\d{2,3})+(?:\.\d{1,2})?$/.test(text) ||
          /^\d+\.\d{1,2}$/.test(text) ||
          /^\d{4,8}$/.test(text);
        const colThreshold = prevIsCurrencyPrefix
          ? Math.max(12, fs * 1.2)
          : (prevEndsNumericToken && nextIsPureNumericCol) || nextIsLargeNumOrPrice
          ? Math.max(4.5, fs * 0.48)
          : Math.max(7.5, fs * 0.8);
        if (gap > colThreshold) {
          cells.push({
            x: sp.x,
            endX: spEnd,
            centerX: (sp.x + spEnd) / 2,
            text,
          });
        } else {
          const needsSpace =
            gap > Math.max(1.2, (sp.fontSize || 10) * 0.14) &&
            !prev.text.endsWith(" ") &&
            !text.startsWith(" ");
          prev.text = `${prev.text}${needsSpace ? " " : ""}${text}`;
          prev.endX = Math.max(prev.endX, spEnd);
          prev.centerX = (prev.x + prev.endX) / 2;
        }
      }

      if (cells.length > 0) {
        allRows.push({
          page: pIdx + 1,
          y: g.anchorY,
          cells,
          lineText: cells.map((c) => c.text).join("\t"),
        });
      }
    }
  }

  return {
    rawText: allRows.map((r) => r.lineText).join("\n"),
    rows: allRows,
  };
}

function stripPercentagesForMoney(text: string): string {
  return text.replace(/@?\s*\d+(?:\.\d+)?\s*%/g, " ");
}

function extractMoneyNumbers(text: string): number[] {
  const cleaned = stripPercentagesForMoney(text);
  const matches = cleaned.match(/(?:₹|rs\.?|inr)?\s*(?:\d{1,3}(?:,\d{2,3})+|\d+)(?:\.\d{1,2})?/gi);
  if (!matches) return [];
  return matches.map((m) => parseNumeric(m)).filter((n) => n >= 0);
}

function isStandardIndianGstSlab(pct: number): boolean {
  if (pct <= 0) return false;
  const slabs = [0.25, 3, 5, 12, 18, 28];
  return slabs.some((s) => Math.abs(pct - s) <= 0.25);
}

function sumMoneyValues(values: string[]): number {
  let sum = 0;
  for (const v of values) {
    const nums = extractMoneyNumbers(v);
    for (const n of nums) {
      if (n > 0) sum += n;
    }
  }
  return Math.round(sum * 100) / 100;
}

function extractLastMoney(values: string[]): number {
  for (let i = values.length - 1; i >= 0; i--) {
    const nums = extractMoneyNumbers(values[i]);
    if (nums.length > 0) return nums[nums.length - 1];
  }
  return 0;
}

function extractGstPctSum(values: string[]): number {
  let sum = 0;
  for (const v of values) {
    const s = String(v || "").trim();
    if (!s) continue;
    const matches = s.match(/\d+(?:\.\d+)?/g);
    if (!matches) continue;
    for (const m of matches) {
      const p = parseFloat(m);
      if (Number.isFinite(p) && p > 0 && p <= 28) {
        sum += p;
      }
    }
  }
  return sum > 0 && sum <= 28 ? Math.round(sum * 100) / 100 : 0;
}

/**
 * Extract bill-level summary (Subtotal, CGST, SGST, IGST, Total GST, Grand Total).
 * Handles multi-column rows cleanly (e.g. Declaration on left + Subtotal on right)
 * and combined "CGST + SGST = Rs. 180" lines without double-counting.
 */
export function extractInvoiceFinancialSummary(
  rawText: string,
  rows?: PdfRow[]
): InvoiceFinancialSummary {
  const candidateStrings: string[] = [];

  if (rows && rows.length > 0) {
    for (const row of rows) {
      // Split side-by-side summary columns cleanly by isolating from keyword cell onward
      let summaryStartIdx = -1;
      for (let idx = 0; idx < row.cells.length; idx++) {
        const lc = row.cells[idx].text.toLowerCase();
        if (
          /\b(?:sub[\s\-]*total|taxable|cgst|sgst|utgst|igst|total\s*(?:gst|tax)|gst\s*total|grand\s*total|invoice\s*total|net\s*(?:total|amount|payable)|total\s*(?:amount|payable|value)|bill\s*total|payable\s*amount|amount\s*payable|final\s*total)\b/.test(
            lc
          ) ||
          lc === "total"
        ) {
          summaryStartIdx = idx;
          break;
        }
      }
      if (summaryStartIdx !== -1) {
        candidateStrings.push(
          row.cells
            .slice(summaryStartIdx)
            .map((c) => c.text)
            .join(" ")
        );
      }
    }
  }

  for (const l of rawText.split(/\r?\n/)) {
    const trimmed = l.trim();
    if (trimmed) candidateStrings.push(trimmed);
  }

  let subtotal = 0;
  let taxableAmount = 0;
  let cgst = 0;
  let sgst = 0;
  let igst = 0;
  let combinedTax = 0;
  let totalTax = 0;
  let grandTotal = 0;
  let genericTotal = 0;
  let inHsnSummaryBlock = false;

  for (const line of candidateStrings) {
    const l = line.toLowerCase().trim();

    if (/hsn\s*\/?\s*sac|hsn\s+summary|tax\s+summary/.test(l)) {
      inHsnSummaryBlock = true;
      continue;
    }

    const nums = extractMoneyNumbers(line).filter((n) => n > 0);
    if (nums.length === 0) continue;
    const lastNum = nums[nums.length - 1];

    if (
      /sub[\s\-]*total|taxable\s*(?:value|amount)|total\s*taxable|goods\s*value|basic\s*(?:total|amount)/i.test(
        l
      )
    ) {
      if (!inHsnSummaryBlock && lastNum > 0) {
        subtotal = Math.max(subtotal, lastNum);
        taxableAmount = Math.max(taxableAmount, lastNum);
      }
      continue;
    }

    if (
      /grand\s*total|invoice\s*total|net\s*(?:total|amount|payable)|total\s*(?:amount|payable|invoice\s*amount)|bill\s*total|payable\s*amount|amount\s*payable|final\s*total|total\s*\(\s*incl/i.test(
        l
      )
    ) {
      grandTotal = Math.max(grandTotal, lastNum);
      continue;
    }

    if (
      /total\s*(?:gst|tax)|gst\s*total|tax\s*amount/i.test(l) ||
      (l.startsWith("gst") && !l.includes("gstin"))
    ) {
      totalTax = Math.max(totalTax, lastNum);
      continue;
    }

    // Combined CGST + SGST on one line (avoid doubling!)
    if (l.includes("cgst") && l.includes("sgst")) {
      if (nums.length >= 2 && nums[0] + nums[1] > lastNum * 0.9) {
        // e.g. "CGST 900 SGST 900"
        cgst = Math.max(cgst, nums[0]);
        sgst = Math.max(sgst, nums[1]);
      } else {
        // e.g. "CGST + SGST = Rs. 180"
        combinedTax = Math.max(combinedTax, lastNum);
      }
      continue;
    }

    if (!inHsnSummaryBlock) {
      if (l.includes("cgst") && !l.includes("cgst%")) {
        cgst = Math.max(cgst, lastNum);
      }
      if ((l.includes("sgst") || l.includes("utgst")) && !l.includes("sgst%")) {
        sgst = Math.max(sgst, lastNum);
      }
      if (l.includes("igst") && !l.includes("igst%")) {
        igst = Math.max(igst, lastNum);
      }
    }

    if (/^total\b/i.test(l) && nums.length <= 2) {
      genericTotal = Math.max(genericTotal, lastNum);
    }
  }

  const splitSum = Math.round((cgst + sgst + igst) * 100) / 100;
  if (totalTax === 0) {
    totalTax = Math.max(splitSum, combinedTax);
  }
  if (combinedTax > 0 && cgst === 0 && sgst === 0) {
    cgst = Math.round((combinedTax / 2) * 100) / 100;
    sgst = Math.round((combinedTax - cgst) * 100) / 100;
  }

  if (grandTotal === 0 && genericTotal > 0) {
    grandTotal = genericTotal;
  }

  if (grandTotal === 0 && subtotal > 0 && totalTax > 0) {
    grandTotal = Math.round((subtotal + totalTax) * 100) / 100;
  }

  if (subtotal === 0 && grandTotal > 0 && totalTax > 0 && grandTotal > totalTax) {
    subtotal = Math.round((grandTotal - totalTax) * 100) / 100;
  }

  const isTaxInclusive = totalTax > 0 || (grandTotal > subtotal && subtotal > 0);
  const effectiveTaxRate =
    subtotal > 0 && totalTax > 0 ? Math.round((totalTax / subtotal) * 1000) / 10 : undefined;

  return {
    subtotal: subtotal || 0,
    taxableAmount: taxableAmount || subtotal || 0,
    cgst,
    sgst,
    igst,
    totalTax,
    grandTotal: grandTotal || subtotal || 0,
    isTaxInclusive,
    effectiveTaxRate,
  };
}

function isFinalFooterStopLine(line: string): boolean {
  const l = line.toLowerCase().trim();
  return (
    /^grand\s*total\b/.test(l) ||
    /^invoice\s*total\b/.test(l) ||
    /^hsn\s*\/?\s*sac\b/.test(l) ||
    /^hsn\s+summary\b/.test(l) ||
    /^tax\s+summary\b/.test(l) ||
    /^amount\s+(?:chargeable|in\s+words)\b/.test(l) ||
    /^bank\s*(?:details|name)\b/.test(l) ||
    /^terms\s*(?:&|and)?\s*conditions\b/.test(l) ||
    /^authorised\s+signatory\b/.test(l) ||
    /^authorized\s+signatory\b/.test(l) ||
    /^declaration\s*:/.test(l)
  );
}

function isSummaryStopLine(line: string): boolean {
  const l = line.toLowerCase().trim();
  return (
    /^sub[\s\-]*total\b/.test(l) ||
    /^total$/i.test(l) ||
    /^total\s*(?:amount|taxable|gst|tax|payable|value|invoice|rs|inr|₹|\(|:|qty)/i.test(l) ||
    isFinalFooterStopLine(l)
  );
}

function isTaxOrMetadataRowInTable(line: string): boolean {
  const l = line.toLowerCase().trim();
  if (l.length < 2) return true;
  if (
    /^(?:cgst|sgst|utgst|igst|round\s*off|gstin|pan\s*:|cin\s*:|ifsc|account\s*no|a\/c\s*no|e\.\s*&\s*o\.e)/i.test(
      l
    ) ||
    /^(?:invoice\s*no|invoice\s*date|mobile\s*:|phone\s*:|email\s*:|gst\s*:)/i.test(l) ||
    /\bgstin\b|\bpan\s*no\b|\bifsc\b/i.test(l) ||
    l.includes("tax invoice") ||
    l.includes("bill of supply") ||
    l.includes("original for recipient") ||
    l.includes("duplicate for transporter")
  ) {
    return true;
  }
  return false;
}

function isExcludedLine(line: string): boolean {
  const l = line.toLowerCase().trim();
  if (l.length < 2) return true;
  if (isSummaryStopLine(l)) return true;

  if (
    l.startsWith("subtotal") ||
    l.startsWith("sub-total") ||
    l.startsWith("sub total") ||
    l.startsWith("grand total") ||
    l.startsWith("total amount") ||
    l.startsWith("total taxable") ||
    l.startsWith("total qty") ||
    l.startsWith("total gst") ||
    l.startsWith("total tax") ||
    l.startsWith("taxable") ||
    l.startsWith("round off") ||
    l.startsWith("buyer") ||
    l.startsWith("consignee") ||
    l.startsWith("customer") ||
    l.startsWith("bill to") ||
    l.startsWith("billed to") ||
    l.startsWith("shipped to") ||
    l.startsWith("ship to") ||
    l.startsWith("invoice no") ||
    l.startsWith("invoice date") ||
    l.startsWith("dated") ||
    l.startsWith("note") ||
    l.startsWith("phone") ||
    l.startsWith("mobile") ||
    l.startsWith("email") ||
    l.startsWith("supplier") ||
    l.startsWith("seller") ||
    l.startsWith("vendor") ||
    l.startsWith("place of supply") ||
    l.startsWith("state code") ||
    l.startsWith("vehicle no") ||
    l.startsWith("e-way") ||
    l.startsWith("cgst") ||
    l.startsWith("sgst") ||
    l.startsWith("utgst") ||
    l.startsWith("igst") ||
    l.startsWith("gst ") ||
    l.startsWith("gst:") ||
    l.startsWith("gstin") ||
    l.startsWith("pan ") ||
    l.startsWith("cin ") ||
    l.startsWith("terms") ||
    l.startsWith("bank ") ||
    l.startsWith("account no") ||
    l.startsWith("a/c no") ||
    l.startsWith("ifsc") ||
    l.startsWith("for ") ||
    l.startsWith("e. & o.e") ||
    /\bgstin\b|\bpan\s*no\b|\bifsc\b/i.test(l) ||
    l.includes("tax invoice") ||
    l.includes("bill of supply") ||
    l.includes("delivery challan") ||
    l.includes("original for recipient") ||
    l.includes("duplicate for transporter")
  ) {
    return true;
  }

  return false;
}

function isTableHeaderLine(line: string): boolean {
  const l = line.toLowerCase();
  // Real table headers do not contain line-item quantities, prices, or HSN digits (ignore % like "GST 18%")
  const withoutPercentages = stripPercentagesForMoney(l);
  if (/\d/.test(withoutPercentages)) {
    return false;
  }
  const hasQty = /\b(?:qty|quantity|quantities|billed\s*qty|invoiced\s*qty|nos|count|boxes?|cartons?|ctns?|pieces?|pcs)\b/i.test(
    l
  );
  const hasRate = /\b(?:rate|price|unit\s*price|unit\s*rate|cost|basic\s*rate|basic\s*price|mrp)\b/i.test(
    l
  );
  if (/hsn\s*\/?\s*sac.*taxable.*(?:cgst|sgst|igst)/i.test(l) && !hasQty && !hasRate) {
    return false; // HSN tax summary table, NOT item table
  }
  const hasName = /\b(?:description|particulars|items?|products?|goods|desc|item\s*name|product\s*name|material)\b/i.test(
    l
  );
  const hasAmount = /\b(?:amount|amt|total|subtotal|sub[\s\-]*total|value|taxable)\b/i.test(l);
  const hasHsn = /\b(?:hsn|sac)\b/i.test(l);

  return (hasName && (hasQty || hasRate || hasHsn || hasAmount)) || (hasQty && (hasRate || hasAmount));
}

type ColRole =
  | "serial"
  | "name"
  | "hsn"
  | "qty"
  | "qtyFallback"
  | "unit"
  | "mrp"
  | "rate"
  | "disc"
  | "taxable"
  | "gstPct"
  | "gstAmt"
  | "amount"
  | "unknown";

function classifyHeaderLabel(label: string): ColRole {
  const c = label.toLowerCase().replace(/\s+/g, " ").trim();
  if (/^(?:sl\.?\s*no\.?|sr\.?\s*no\.?|s\.?\s*no\.?|no\.?|#)$/.test(c)) return "serial";
  if (/description|particulars|item\s*name|product\s*name|goods|material|\bitems?\b|\bproducts?\b|\bdesc\b/.test(c))
    return "name";
  if (/^(?:hsn|sac|hsn\/sac|hsn\s*code|sku)$/.test(c) || /\b(?:hsn|sac)\b/.test(c)) return "hsn";
  if (/\b(?:qty|quantity|quantities|billed\s*qty|invoiced\s*qty|nos|count)\b/.test(c)) return "qty";
  if (/^(?:box(?:es)?|cartons?|ctns?|pieces?|pcs|pkts?|packets?|packs?|bags?|bottles?)$/.test(c))
    return "qtyFallback";
  if (/^(?:unit|uom|per|pkg|pack)$/.test(c)) return "unit";
  if (/\bm\.?\s*r\.?\s*p\.?\b/.test(c)) return "mrp";
  if (
    /\b(?:gst|tax|igst|cgst|sgst|utgst)\s*%|\b(?:gst|tax)\s*rate\b|^gst$|^tax$/.test(c)
  )
    return "gstPct";
  if (
    /\b(?:gst\s*amt|gst\s*amount|tax\s*amt|tax\s*amount|total\s*tax|igst\s*amt|cgst\s*amt|sgst\s*amt|utgst\s*amt)\b/.test(
      c
    ) ||
    /^(?:cgst|sgst|utgst|igst)(?:\s*@?\s*\d+(?:\.\d+)?\s*%?)?$/.test(c) ||
    /^(?:gst|tax)\s*@?\s*\d+(?:\.\d+)?\s*%$/.test(c)
  )
    return "gstAmt";
  if (/\b(?:disc|discount|sch|scheme)\b/.test(c)) return "disc";
  if (
    !/\b(?:incl|inclusive)\b/i.test(c) &&
    /\b(?:taxable(?:\s*(?:val(?:ue)?|amt|amount))?|assessable\s*(?:val(?:ue)?|amt|amount)|sub[\s\-]*total|subtotal|basic\s*(?:val(?:ue)?|amt|amount)|net\s*taxable)\b/.test(
      c
    )
  )
    return "taxable";
  if (/\b(?:rate|price|unit\s*price|unit\s*rate|cost|basic\s*rate|basic\s*price|rate\/unit|price\/unit|net\s*rate)\b/.test(c))
    return "rate";
  if (/\b(?:amount|amt|total|net\s*(?:amount|amt|total|value)|total\s*(?:amt|amount|value)|line\s*total|item\s*total|gross\s*(?:amt|amount|value)|value)\b/.test(c))
    return "amount";
  return "unknown";
}

function disambiguateQtyAndRate(
  valA: number | string | undefined,
  valB: number | string | undefined,
  strA?: string,
  strB?: string,
  isHeaderMapped: boolean = false
): { qty: number; rate: number } {
  const numA = parseNumeric(valA);
  const numB = parseNumeric(valB);

  if (numA <= 0 || numB <= 0) {
    return { qty: Math.max(1, numA || numB), rate: numA > 0 ? numA : numB };
  }

  const sA = String(strA || valA || "").toLowerCase();
  const sB = String(strB || valB || "").toLowerCase();

  const unitOnA = /(?:pcs|nos|kg|kilo|bag|box|pkt|pks|unit|ltr|litre|btl|can|tin|doz)/i.test(sA);
  const unitOnB = /(?:pcs|nos|kg|kilo|bag|box|pkt|pks|unit|ltr|litre|btl|can|tin|doz)/i.test(sB);

  if (unitOnA && !unitOnB) return { qty: numA, rate: numB };
  if (unitOnB && !unitOnA) return { qty: numB, rate: numA };

  const priceOnA = /(?:₹|rs\.?|inr|@|\/\-|\/pc|\/kg|\/unit)/i.test(sA);
  const priceOnB = /(?:₹|rs\.?|inr|@|\/\-|\/pc|\/kg|\/unit)/i.test(sB);

  if (priceOnA && !priceOnB) return { qty: numB, rate: numA };
  if (priceOnB && !priceOnA) return { qty: numA, rate: numB };

  if (isHeaderMapped) return { qty: numA, rate: numB };

  const aHasDecimals = !Number.isInteger(numA);
  const bHasDecimals = !Number.isInteger(numB);
  if (aHasDecimals && !bHasDecimals) return { qty: numB, rate: numA };
  if (bHasDecimals && !aHasDecimals) return { qty: numA, rate: numB };

  if (numA > numB && numB <= 100 && numA >= 50) return { qty: numB, rate: numA };
  if (numB > numA && numA <= 100 && numB >= 50) return { qty: numA, rate: numB };

  return { qty: numA, rate: numB };
}

function finalizeItemFromFields(input: {
  rawName: string;
  qty: number;
  rate: number;
  unitStr?: string;
  hsnCode?: string;
  lineGstPct?: number;
  lineGstAmt?: number;
  lineTaxable?: number;
  lineAmount?: number;
  twoNumTotalAmbiguous?: boolean;
}): InternalItem | null {
  let cleanName = input.rawName
    .replace(/^(?:#\s*\d+\s*|\d{1,3}[\.\)]\s+)/, "")
    .replace(/[\s\t]+/g, " ")
    .trim();

  let hsnCode = input.hsnCode;
  const trailingHsn = cleanName.match(/\s+(\d{4,8})$/);
  if (trailingHsn) {
    if (!hsnCode) hsnCode = trailingHsn[1];
    cleanName = cleanName.slice(0, trailingHsn.index).trim();
  }

  if (
    /^(?:sub[\s\-]*total|subtotal|grand\s*total|total|net\s*total|round\s*off|rounding|cgst|sgst|igst|utgst|gst|tax|discount|cess|freight|balance|opening|closing)$/i.test(
      cleanName
    )
  ) {
    return null;
  }

  let qty = input.qty;
  let rate = input.rate;
  const lineTaxable = input.lineTaxable || 0;
  const lineAmount = input.lineAmount || 0;
  const lineGstAmt = input.lineGstAmt || 0;
  const lineGstPct = input.lineGstPct || 0;

  // Derive missing qty from line total if available
  const refTotalForQty =
    lineTaxable > 0
      ? lineTaxable
      : lineAmount > 0 && lineGstAmt > 0
      ? Math.max(0, lineAmount - lineGstAmt)
      : lineAmount;
  if (qty <= 0 && rate > 0 && refTotalForQty > 0) {
    qty = Math.max(1, Math.round((refTotalForQty / rate) * 100) / 100);
  }

  const hasAnyValue = rate > 0 || lineTaxable > 0 || lineAmount > 0;
  if (cleanName.length < 2 || qty <= 0 || !hasAnyValue || !/[a-zA-Z]/.test(cleanName)) {
    return null;
  }

  // Always compute each box/piece pre-GST rate from the item's subtotal when present
  let preTaxTotal = 0;
  let lineTaxTotal = 0;
  let pendingLineGstPct = 0;

  if (lineTaxable > 0) {
    preTaxTotal = lineTaxable;
    rate = preTaxTotal / qty;
    if (lineGstAmt > 0) {
      lineTaxTotal = lineGstAmt;
    } else if (lineAmount > lineTaxable + 0.5) {
      lineTaxTotal = Math.round((lineAmount - lineTaxable) * 100) / 100;
    } else if (lineGstPct > 0) {
      pendingLineGstPct = lineGstPct;
    }
  } else if (lineAmount > 0) {
    if (lineGstAmt > 0) {
      const afterTaxBase = lineAmount - lineGstAmt;
      const pctIfIncluded = afterTaxBase > 0 ? (lineGstAmt / afterTaxBase) * 100 : 0;
      const pctIfExcluded = lineAmount > 0 ? (lineGstAmt / lineAmount) * 100 : 0;
      const rateMatchesIncluded =
        rate > 0 &&
        afterTaxBase > 0 &&
        Math.abs(qty * rate - afterTaxBase) <= Math.max(2, afterTaxBase * 0.02);
      const rateMatchesExcluded =
        rate > 0 && Math.abs(qty * rate - lineAmount) <= Math.max(2, lineAmount * 0.02);
      const lineExceedsRateProd =
        rate > 0 && lineAmount > qty * rate + Math.min(1, lineGstAmt * 0.5);

      if (
        afterTaxBase > 0 &&
        (rateMatchesIncluded ||
          lineExceedsRateProd ||
          (!rateMatchesExcluded &&
            isStandardIndianGstSlab(pctIfIncluded) &&
            !isStandardIndianGstSlab(pctIfExcluded)))
      ) {
        preTaxTotal = afterTaxBase;
      } else {
        preTaxTotal = lineAmount;
      }
      rate = preTaxTotal / qty;
      lineTaxTotal = lineGstAmt;
    } else if (lineGstPct > 0) {
      const baseProd = rate > 0 ? qty * rate : 0;
      const expectedWithGst = baseProd * (1 + lineGstPct / 100);
      if (rate > 0 && Math.abs(lineAmount - expectedWithGst) <= Math.max(3, lineAmount * 0.02)) {
        preTaxTotal = Math.round((lineAmount / (1 + lineGstPct / 100)) * 100) / 100;
        lineTaxTotal = Math.round((lineAmount - preTaxTotal) * 100) / 100;
        rate = preTaxTotal / qty;
      } else {
        preTaxTotal = lineAmount;
        rate = preTaxTotal / qty;
        pendingLineGstPct = lineGstPct;
      }
    } else {
      preTaxTotal = lineAmount;
      rate = preTaxTotal / qty;
    }
  } else {
    preTaxTotal = qty * rate;
    if (lineGstAmt > 0) {
      lineTaxTotal = lineGstAmt;
    } else if (lineGstPct > 0) {
      lineTaxTotal = Math.round(preTaxTotal * (lineGstPct / 100) * 100) / 100;
    }
  }

  if (rate <= 0) return null;

  const baseRate = Math.round(rate * 100) / 100;
  const unit = normalizeUnit(input.unitStr || "Units");
  const perUnitTax = lineTaxTotal > 0 ? Math.round((lineTaxTotal / qty) * 100) / 100 : 0;
  const inclusiveCost =
    lineTaxTotal > 0
      ? Math.round(((preTaxTotal + lineTaxTotal) / qty) * 100) / 100
      : baseRate;

  return {
    name: cleanName,
    sku: hsnCode ? `SKU-${hsnCode}` : generateSkuFromName(cleanName),
    quantity: qty,
    unit,
    baseCostPrice: baseRate,
    costPrice: inclusiveCost,
    taxAmount: perUnitTax,
    taxRate:
      baseRate > 0 && perUnitTax > 0
        ? Math.round((perUnitTax / baseRate) * 1000) / 10
        : lineGstPct || 0,
    suggestedSellingPrice: Math.max(
      Math.round(inclusiveCost * 1.25),
      Math.round(inclusiveCost + 1)
    ),
    hsn: hsnCode,
    lineTaxTotal,
    lineGstPct,
    lineAmount,
    lineTaxable: lineTaxable > 0 ? lineTaxable : undefined,
    lineSubtotal: Math.round(preTaxTotal * 10000) / 10000,
    pendingLineGstPct: pendingLineGstPct > 0 ? pendingLineGstPct : undefined,
    twoNumTotalAmbiguous: input.twoNumTotalAmbiguous,
  };
}

interface CoordHeaderCol {
  role: ColRole;
  rawText: string;
  x: number;
  endX: number;
  centerX: number;
}

function assignCellToCoordColumn(
  cell: PdfCell,
  activeCols: CoordHeaderCol[],
  nameCol: CoordHeaderCol | undefined,
  afterNameX: number,
  serialEndX: number
): CoordHeaderCol {
  const txt = cell.text.trim();
  const isUnitWord = /^(?:boxes|box|pcs|pc|nos|kg|kilo|gm|gram|bag|bags|pkt|pks|pk|pack|pouch|ltr|liter|litre|btl|bottles?|tin|can|jar|doz|dozen|dz|crt|crtn|cartons?|cases?|cs|cr|units?)$/i.test(
    txt
  );
  const isCurrencyOrNum = /^(?:₹|rs\.?|inr)?\s*[\d,\.%\/\-]+$/i.test(txt);

  if (
    nameCol &&
    !isUnitWord &&
    !isCurrencyOrNum &&
    /[a-zA-Z]{2,}/.test(txt) &&
    cell.x < afterNameX - 6 &&
    cell.endX > serialEndX + 2
  ) {
    return nameCol;
  }

  let bestCol = activeCols[0];
  let bestDist = Infinity;

  for (const col of activeCols) {
    const overlap = Math.min(cell.endX, col.endX) - Math.max(cell.x, col.x);
    const dist =
      overlap > 0
        ? Math.abs(cell.centerX - col.centerX) * 0.35
        : Math.min(
            Math.abs(cell.centerX - col.centerX),
            Math.abs(cell.x - col.x)
          );
    if (dist < bestDist) {
      bestDist = dist;
      bestCol = col;
    }
  }

  return bestCol;
}

/**
 * Tier 1: Coordinate-aware table extraction using exact PDF x/y spans.
 */
function extractFromCoordinateRows(rows: PdfRow[]): InternalItem[] {
  const items: InternalItem[] = [];
  let activeCols: CoordHeaderCol[] = [];
  let headerFallbackUnit = "";
  let inTable = false;
  let hasHitFinalFooter = false;
  let inTaxSummaryTable = false;
  let lastHeaderRowIdx = -1;
  let lastHeaderY = 0;
  let itemsInCurrentTable = 0;
  let pendingNameBuffer = "";
  let prevPage = 0;

  const computeColGeometry = () => {
    const nameCol = activeCols.find((c) => c.role === "name");
    const serialCol = activeCols.find((c) => c.role === "serial");
    const afterNameCol = nameCol
      ? activeCols.find((c) => c.centerX > nameCol.centerX && c.role !== "unknown")
      : undefined;
    const afterNameX = afterNameCol ? afterNameCol.x : Infinity;
    const serialEndX = serialCol ? serialCol.endX : -Infinity;
    return { nameCol, afterNameX, serialEndX };
  };

  const bucketRowCells = (row: PdfRow) => {
    const { nameCol, afterNameX, serialEndX } = computeColGeometry();
    const bucket = new Map<ColRole, string[]>();
    let serialText = "";

    const nameColIdx = activeCols.findIndex((c) => c.role === "name");
    const numericColIdx = activeCols.findIndex(
      (c) => c.role === "qty" || c.role === "rate" || c.role === "taxable" || c.role === "amount"
    );
    if (
      row.cells.length === activeCols.length &&
      nameColIdx !== -1 &&
      /[a-zA-Z]/.test(row.cells[nameColIdx].text) &&
      (numericColIdx === -1 || /\d/.test(row.cells[numericColIdx].text))
    ) {
      for (let cIdx = 0; cIdx < activeCols.length; cIdx++) {
        const role = activeCols[cIdx].role;
        const txt = row.cells[cIdx].text;
        if (role === "serial") {
          serialText += (serialText ? " " : "") + txt;
        } else {
          const list = bucket.get(role) || [];
          list.push(txt);
          bucket.set(role, list);
        }
      }
      return { bucket, serialText };
    }

    for (const cell of row.cells) {
      const bestCol = assignCellToCoordColumn(cell, activeCols, nameCol, afterNameX, serialEndX);
      if (bestCol.role === "serial") {
        serialText += (serialText ? " " : "") + cell.text;
      } else {
        const list = bucket.get(bestCol.role) || [];
        list.push(cell.text);
        bucket.set(bestCol.role, list);
      }
    }
    return { bucket, serialText };
  };

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowText = row.cells.map((c) => c.text).join(" ").trim();
    const rowLower = rowText.toLowerCase();

    if (/hsn\s*\/?\s*sac.*taxable.*(?:cgst|sgst|igst)/i.test(rowLower) && !/\b(?:qty|quantity|rate|price)\b/i.test(rowLower)) {
      inTaxSummaryTable = true;
      inTable = false;
      pendingNameBuffer = "";
      prevPage = row.page;
      continue;
    }

    // Merge 2-line split header immediately below an active header before any data row is read
    if (
      inTable &&
      itemsInCurrentTable === 0 &&
      lastHeaderRowIdx !== -1 &&
      i - lastHeaderRowIdx <= 2 &&
      Math.abs(lastHeaderY - row.y) <= 26 &&
      !/\d/.test(stripPercentagesForMoney(rowText))
    ) {
      for (const cell of row.cells) {
        let targetCol = activeCols[0];
        let minD = Infinity;
        for (const col of activeCols) {
          const ov = Math.min(cell.endX, col.endX) - Math.max(cell.x, col.x);
          const d = ov > 0 ? Math.abs(cell.centerX - col.centerX) * 0.25 : Math.abs(cell.centerX - col.centerX);
          if (d < minD) {
            minD = d;
            targetCol = col;
          }
        }
        if (minD < 60) {
          targetCol.rawText = `${targetCol.rawText} ${cell.text}`.trim();
          targetCol.x = Math.min(targetCol.x, cell.x);
          targetCol.endX = Math.max(targetCol.endX, cell.endX);
          targetCol.centerX = (targetCol.x + targetCol.endX) / 2;
          const reclassified = classifyHeaderLabel(targetCol.rawText);
          if (reclassified !== "unknown" && reclassified !== "qtyFallback") {
            targetCol.role = reclassified;
          }
        }
      }
      prevPage = row.page;
      continue;
    }

    if (isTableHeaderLine(rowText) && row.cells.length >= 2) {
      const hasPrimaryQty = row.cells.some((c) => classifyHeaderLabel(c.text) === "qty");
      let fallbackUnit = "";
      const mappedCols: CoordHeaderCol[] = row.cells.map((c) => {
        let role = classifyHeaderLabel(c.text);
        if (role === "qtyFallback") {
          if (!hasPrimaryQty) {
            role = "qty";
            fallbackUnit = normalizeUnit(c.text);
          } else {
            role = "unknown";
          }
        }
        return {
          role,
          rawText: c.text,
          x: c.x,
          endX: c.endX,
          centerX: c.centerX,
        };
      });
      const hasName = mappedCols.some((c) => c.role === "name");
      const hasNumericCol = mappedCols.some(
        (c) => c.role === "qty" || c.role === "rate" || c.role === "amount" || c.role === "taxable"
      );

      if (hasName && hasNumericCol) {
        activeCols = mappedCols.sort((a, b) => a.centerX - b.centerX);
        headerFallbackUnit = fallbackUnit;
        inTable = true;
        inTaxSummaryTable = false;
        hasHitFinalFooter = false;
        lastHeaderRowIdx = i;
        lastHeaderY = row.y;
        itemsInCurrentTable = 0;
        pendingNameBuffer = "";
        prevPage = row.page;
        continue;
      }
    }

    // Resume on Page 2+ if items continue directly without repeating the table header
    if (
      !inTable &&
      activeCols.length >= 3 &&
      !hasHitFinalFooter &&
      !inTaxSummaryTable &&
      row.page > prevPage &&
      !isSummaryStopLine(rowText) &&
      !isExcludedLine(rowText)
    ) {
      const { bucket } = bucketRowCells(row);
      const candName = (bucket.get("name") || []).join(" ").trim();
      const candNums =
        parseNumeric((bucket.get("qty") || []).join(" ")) > 0 ||
        parseNumeric((bucket.get("rate") || []).join(" ")) > 0 ||
        extractLastMoney(bucket.get("taxable") || []) > 0 ||
        extractLastMoney(bucket.get("amount") || []) > 0;
      if (candName && /[a-zA-Z]/.test(candName) && candNums) {
        inTable = true;
      }
    }

    prevPage = row.page;

    if (!inTable || activeCols.length === 0) continue;

    if (isFinalFooterStopLine(rowText)) {
      inTable = false;
      hasHitFinalFooter = true;
      pendingNameBuffer = "";
      continue;
    }

    if (isSummaryStopLine(rowText)) {
      inTable = false;
      pendingNameBuffer = "";
      continue;
    }

    if (isTaxOrMetadataRowInTable(rowText)) continue;

    const { bucket, serialText } = bucketRowCells(row);

    const nameCellText = (bucket.get("name") || []).join(" ").trim();
    if (
      /^(?:sub[\s\-]*total|subtotal|grand\s*total|total|net\s*total|invoice\s*total)$/i.test(
        nameCellText
      )
    ) {
      inTable = false;
      pendingNameBuffer = "";
      continue;
    }
    let hsnText = (bucket.get("hsn") || []).join("").trim();
    let qtyRaw = (bucket.get("qty") || []).join(" ").trim();
    if (!hsnText && /^\d{4,8}\s+\d/.test(qtyRaw)) {
      const splitHsn = qtyRaw.match(/^(\d{4,8})\s+(.+)$/);
      if (splitHsn) {
        hsnText = splitHsn[1];
        qtyRaw = splitHsn[2].trim();
      }
    }
    const unitRaw = (bucket.get("unit") || []).join(" ").trim();
    const rateRaw = (bucket.get("rate") || []).join(" ").trim();
    const taxableCells = bucket.get("taxable") || [];
    const gstPctCells = bucket.get("gstPct") || [];
    const gstAmtCells = bucket.get("gstAmt") || [];
    const amountCells = bucket.get("amount") || [];

    const parsedQty = parseQtyAndInlineUnit(qtyRaw);
    let qtyNum = parsedQty.qty;
    let unitStr = unitRaw || parsedQty.unit || headerFallbackUnit || "";
    let rateNum = parseNumeric(rateRaw);
    const taxableNum = extractLastMoney(taxableCells);
    const amountNum = extractLastMoney(amountCells);

    // Split % vs rupee amounts across gstPct / gstAmt columns (handles CGST + SGST columns cleanly)
    const pctCandidates: string[] = [];
    const amtCandidates: string[] = [];
    for (const c of gstPctCells) {
      const m = extractMoneyNumbers(c);
      if (!c.includes("%") && m.length > 0 && m[m.length - 1] > 28) {
        amtCandidates.push(c);
      } else {
        pctCandidates.push(c);
      }
    }
    for (const c of gstAmtCells) {
      const m = extractMoneyNumbers(c);
      if (/%/.test(c) && m.length === 0) {
        pctCandidates.push(c);
      } else {
        amtCandidates.push(c);
      }
    }
    const gstPctNum = extractGstPctSum(pctCandidates);
    const gstAmtNum = sumMoneyValues(amtCandidates);

    const hasAnyNumbers = qtyNum > 0 || rateNum > 0 || amountNum > 0 || taxableNum > 0;

    // Wrapped / vertically-centered description support
    if (nameCellText && !hasAnyNumbers && /[a-zA-Z]/.test(nameCellText)) {
      if (
        itemsInCurrentTable === 0 &&
        /^(?:no\.?|name|goods|items?|description|billed|shipped|of\s+goods|per|disc\.?\s*%?|val(?:ue)?|amt|incl\.?\s*of\s*tax|rate|sac|uom|taxable|cgst|sgst|igst|gst)$/i.test(
          nameCellText
        )
      ) {
        continue;
      }

      const nextRow = rows[i + 1];
      let nextHasEmptyNameWithNums = false;
      if (nextRow && !isSummaryStopLine(nextRow.cells.map((c) => c.text).join(" "))) {
        const nextBuckets = bucketRowCells(nextRow);
        const nextName = (nextBuckets.bucket.get("name") || []).join(" ").trim();
        const nextNums =
          parseNumeric((nextBuckets.bucket.get("qty") || []).join(" ")) > 0 ||
          parseNumeric((nextBuckets.bucket.get("rate") || []).join(" ")) > 0 ||
          extractLastMoney(nextBuckets.bucket.get("taxable") || []) > 0 ||
          extractLastMoney(nextBuckets.bucket.get("amount") || []) > 0;
        if (!nextName && nextNums) {
          nextHasEmptyNameWithNums = true;
        }
      }

      if (serialText || pendingNameBuffer || nextHasEmptyNameWithNums || items.length === 0) {
        pendingNameBuffer = `${pendingNameBuffer} ${nameCellText}`.trim();
      } else if (items.length > 0 && !serialText) {
        // Append continuation text to previous item's name
        items[items.length - 1].name = `${items[items.length - 1].name} ${nameCellText}`.trim();
      } else {
        pendingNameBuffer = `${pendingNameBuffer} ${nameCellText}`.trim();
      }
      continue;
    }

    if (!hasAnyNumbers) continue;

    // Combine serial-stripped name or pending buffered name
    let combinedName = `${pendingNameBuffer} ${nameCellText}`.trim();
    pendingNameBuffer = "";
    if (!combinedName && serialText && /[a-zA-Z]/.test(serialText)) {
      combinedName = serialText;
    }

    // Look ahead 1 row if numbers sit above wrapped name line (bottom-aligned name)
    if (!combinedName && i + 1 < rows.length) {
      const lookRow = rows[i + 1];
      const lookText = lookRow.cells.map((c) => c.text).join(" ").trim();
      if (!isSummaryStopLine(lookText) && !isTaxOrMetadataRowInTable(lookText)) {
        const lookBuckets = bucketRowCells(lookRow);
        const lookName = (lookBuckets.bucket.get("name") || []).join(" ").trim();
        const lookHasNums =
          parseNumeric((lookBuckets.bucket.get("qty") || []).join(" ")) > 0 ||
          parseNumeric((lookBuckets.bucket.get("rate") || []).join(" ")) > 0 ||
          extractLastMoney(lookBuckets.bucket.get("taxable") || []) > 0 ||
          extractLastMoney(lookBuckets.bucket.get("amount") || []) > 0;
        if (lookName && !lookHasNums && /[a-zA-Z]/.test(lookName)) {
          combinedName = lookName;
          i++;
        }
      }
    }

    // Check if qty & rate were swapped or had explicit units/currency cues
    if (qtyNum > 0 && rateNum > 0) {
      const dis = disambiguateQtyAndRate(qtyNum, rateNum, qtyRaw, rateRaw, true);
      // Only accept disambiguation swap if mathematically consistent with line total
      const lineRef = taxableNum || amountNum;
      if (dis.qty !== qtyNum && lineRef > 0) {
        const directDiff = Math.abs(qtyNum * rateNum - lineRef);
        const swapDiff = Math.abs(dis.qty * dis.rate - lineRef);
        if (swapDiff <= directDiff) {
          qtyNum = dis.qty;
          rateNum = dis.rate;
        }
      } else {
        qtyNum = dis.qty;
        rateNum = dis.rate;
      }
    }

    if (!unitStr && rateRaw) {
      const uMatch = rateRaw.match(/\/\s*([a-zA-Z]+)/);
      if (uMatch) unitStr = uMatch[1];
    }

    const item = finalizeItemFromFields({
      rawName: combinedName,
      qty: qtyNum,
      rate: rateNum,
      unitStr,
      hsnCode: /^\d{4,8}$/.test(hsnText) ? hsnText : undefined,
      lineGstPct: gstPctNum,
      lineGstAmt: gstAmtNum,
      lineTaxable: taxableNum,
      lineAmount: amountNum,
    });

    if (item) {
      items.push(item);
      itemsInCurrentTable++;
    }
  }

  return items;
}

/**
 * Tier 2: Tokenized / delimited line parser for pasted text OR headerless PDFs.
 */
function extractFromTextLines(rawText: string): InternalItem[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const items: InternalItem[] = [];
  const visitedKeys = new Set<string>();

  const pushUnique = (item: InternalItem | null): boolean => {
    if (!item) return false;
    const key = `${item.name.toLowerCase()}|${item.quantity}|${item.baseCostPrice}`;
    if (visitedKeys.has(key)) return false;
    visitedKeys.add(key);
    items.push(item);
    return true;
  };

  interface HeaderColIdx {
    totalCols: number;
    hasSerialCol: boolean;
    nameIdx: number;
    hsnIdx: number;
    qtyIdx: number;
    rateIdx: number;
    unitIdx: number;
    taxableIdx: number;
    gstPctIdxs: number[];
    gstAmtIdxs: number[];
    amountIdx: number;
    headerFallbackUnit: string;
    hasNoRateOnlyTotal: boolean;
  }

  const mapHeader = (line: string, delim: string): HeaderColIdx => {
    const cols =
      delim === "pipe"
        ? line.split("|")
        : delim === "tab"
        ? line.split("\t")
        : delim === "multispace"
        ? line.split(/\s{2,}/)
        : delim === "comma"
        ? line.split(",")
        : line.split(/\s{2,}|\t+|\|/);

    const cleanCols = cols.map((c) => c.trim()).filter(Boolean);
    const map: HeaderColIdx = {
      totalCols: cleanCols.length,
      hasSerialCol: false,
      nameIdx: -1,
      hsnIdx: -1,
      qtyIdx: -1,
      rateIdx: -1,
      unitIdx: -1,
      taxableIdx: -1,
      gstPctIdxs: [],
      gstAmtIdxs: [],
      amountIdx: -1,
      headerFallbackUnit: "",
      hasNoRateOnlyTotal: false,
    };

    let fallbackQtyIdx = -1;
    let fallbackQtyUnit = "";

    cleanCols.forEach((col, idx) => {
      const role = classifyHeaderLabel(col);
      if (role === "serial") map.hasSerialCol = true;
      else if (role === "name" && map.nameIdx === -1) map.nameIdx = idx;
      else if (role === "hsn" && map.hsnIdx === -1) map.hsnIdx = idx;
      else if (role === "qty" && map.qtyIdx === -1) map.qtyIdx = idx;
      else if (role === "qtyFallback" && fallbackQtyIdx === -1) {
        fallbackQtyIdx = idx;
        fallbackQtyUnit = normalizeUnit(col);
      } else if (role === "rate" && map.rateIdx === -1) map.rateIdx = idx;
      else if (role === "unit" && map.unitIdx === -1) map.unitIdx = idx;
      else if (role === "taxable" && map.taxableIdx === -1) map.taxableIdx = idx;
      else if (role === "gstPct") map.gstPctIdxs.push(idx);
      else if (role === "gstAmt") map.gstAmtIdxs.push(idx);
      else if (role === "amount" && map.amountIdx === -1) map.amountIdx = idx;
    });

    if (map.qtyIdx === -1 && fallbackQtyIdx !== -1) {
      map.qtyIdx = fallbackQtyIdx;
      map.headerFallbackUnit = fallbackQtyUnit;
    }
    map.hasNoRateOnlyTotal =
      map.rateIdx === -1 && (map.taxableIdx !== -1 || map.amountIdx !== -1);
    return map;
  };

  let activeHeaderMap: HeaderColIdx | null = null;
  const hasExplicitHeader = lines.some((l) => isTableHeaderLine(l));
  let seenExplicitHeader = false;
  let stoppedAtSummary = false;
  let headerHasNoRateOnlyTotal = false;
  let headerUnitHint = "";

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (isTableHeaderLine(line)) {
      seenExplicitHeader = true;
      stoppedAtSummary = false;
      headerHasNoRateOnlyTotal =
        /\b(?:amount|amt|total|subtotal|sub[\s\-]*total|value|taxable)\b/i.test(line) &&
        !/\b(?:rate|price|cost|basic\s*rate|basic\s*price|mrp)\b/i.test(line);
      const unitTokMatch = line.match(
        /\b(boxes|box|cartons|ctns|pieces|pcs|packets|pkts|bags|bottles)\b/i
      );
      headerUnitHint = unitTokMatch ? normalizeUnit(unitTokMatch[1]) : "";
      const delim = line.includes("|")
        ? "pipe"
        : line.includes("\t")
        ? "tab"
        : /\s{2,}/.test(line)
        ? "multispace"
        : line.includes(",") && (line.match(/,/g) || []).length >= 3
        ? "comma"
        : null;
      if (delim) activeHeaderMap = mapHeader(line, delim);
      continue;
    }

    if (hasExplicitHeader && (!seenExplicitHeader || stoppedAtSummary)) continue;
    if (isSummaryStopLine(line)) {
      if (seenExplicitHeader) stoppedAtSummary = true;
      continue;
    }
    if (isExcludedLine(line)) continue;

    // Delimited Strategy
    const delimiter = line.includes("|")
      ? "pipe"
      : line.includes("\t")
      ? "tab"
      : /\s{2,}/.test(line)
      ? "multispace"
      : line.includes(",") && (line.match(/,/g) || []).length >= 3
      ? "comma"
      : null;

    if (delimiter) {
      const rawCols =
        delimiter === "pipe"
          ? line.split("|")
          : delimiter === "tab"
          ? line.split("\t")
          : delimiter === "multispace"
          ? line.split(/\s{2,}/)
          : line.split(",");
      const cols = rawCols.map((c) => c.trim()).filter(Boolean);

      if (cols.length >= 3) {
        if (
          activeHeaderMap &&
          activeHeaderMap.nameIdx !== -1 &&
          activeHeaderMap.qtyIdx !== -1 &&
          (activeHeaderMap.rateIdx !== -1 ||
            activeHeaderMap.taxableIdx !== -1 ||
            activeHeaderMap.amountIdx !== -1)
        ) {
          const rowHasSerial = /^\d{1,4}[\.\)]?$/.test(cols[0]);
          const shift = rowHasSerial && !activeHeaderMap.hasSerialCol ? 1 : 0;

          const nameIdx = activeHeaderMap.nameIdx + shift;
          const qtyIdx = activeHeaderMap.qtyIdx + shift;
          const rateIdx = activeHeaderMap.rateIdx !== -1 ? activeHeaderMap.rateIdx + shift : -1;
          const unitIdx = activeHeaderMap.unitIdx !== -1 ? activeHeaderMap.unitIdx + shift : -1;
          const hsnIdx = activeHeaderMap.hsnIdx !== -1 ? activeHeaderMap.hsnIdx + shift : -1;
          const taxableIdx =
            activeHeaderMap.taxableIdx !== -1 ? activeHeaderMap.taxableIdx + shift : -1;
          const amountIdx =
            activeHeaderMap.amountIdx !== -1 ? activeHeaderMap.amountIdx + shift : -1;

          const hasValueCol =
            (rateIdx !== -1 && rateIdx < cols.length) ||
            (taxableIdx !== -1 && taxableIdx < cols.length) ||
            (amountIdx !== -1 && amountIdx < cols.length);

          if (nameIdx < cols.length && qtyIdx < cols.length && hasValueCol) {
            const rawQty = cols[qtyIdx];
            const rawRate = rateIdx !== -1 && rateIdx < cols.length ? cols[rateIdx] : "";
            const qParsed = parseQtyAndInlineUnit(rawQty);
            const resolvedQty = qParsed.qty || parseNumeric(rawQty);
            const dis =
              rawRate !== ""
                ? disambiguateQtyAndRate(resolvedQty, rawRate, rawQty, rawRate, true)
                : { qty: resolvedQty, rate: 0 };

            const pctCells = activeHeaderMap.gstPctIdxs
              .map((idx) => cols[idx + shift])
              .filter(Boolean);
            const amtCells = activeHeaderMap.gstAmtIdxs
              .map((idx) => cols[idx + shift])
              .filter(Boolean);

            const item = finalizeItemFromFields({
              rawName: cols[nameIdx],
              qty: dis.qty,
              rate: dis.rate,
              unitStr:
                (unitIdx !== -1 && unitIdx < cols.length && cols[unitIdx]) ||
                qParsed.unit ||
                activeHeaderMap.headerFallbackUnit ||
                headerUnitHint,
              hsnCode:
                hsnIdx !== -1 && hsnIdx < cols.length && /^\d{4,8}$/.test(cols[hsnIdx] || "")
                  ? cols[hsnIdx]
                  : undefined,
              lineGstPct: extractGstPctSum(pctCells),
              lineGstAmt: sumMoneyValues(amtCells),
              lineTaxable:
                taxableIdx !== -1 && taxableIdx < cols.length && cols[taxableIdx]
                  ? parseNumeric(cols[taxableIdx])
                  : 0,
              lineAmount:
                amountIdx !== -1 && amountIdx < cols.length && cols[amountIdx]
                  ? parseNumeric(cols[amountIdx])
                  : 0,
            });
            if (pushUnique(item)) continue;
          }
        }

        // Factor-based fallback over columns
        const startIdx = /^\d{1,4}[\.\)]?$/.test(cols[0]) ? 1 : 0;
        if (startIdx < cols.length && /[a-zA-Z]/.test(cols[startIdx])) {
          const rest = cols.slice(startIdx + 1);
          let hsn: string | undefined;
          let unit = headerUnitHint || "Units";
          let gstPct = 0;
          const candidateNums: Array<{ num: number; raw: string }> = [];

          for (let c = 0; c < rest.length; c++) {
            const colText = rest[c];
            if (!hsn && c === 0 && /^\d{4,8}$/.test(colText)) {
              hsn = colText;
              continue;
            }
            if (/%/.test(colText)) {
              const p = parseNumeric(colText);
              if (p > 0 && isStandardIndianGstSlab(p) && gstPct === 0) gstPct = p;
              continue;
            }
            const qInline = parseQtyAndInlineUnit(colText);
            if (qInline.unit && qInline.qty > 0) {
              unit = qInline.unit;
              candidateNums.push({ num: qInline.qty, raw: colText });
              continue;
            }
            if (/^[a-zA-Z]{2,8}$/.test(colText) && !/(?:total|tax|gst|disc|free)/i.test(colText)) {
              unit = colText;
              continue;
            }
            const num = parseNumeric(colText);
            if (num > 0) candidateNums.push({ num, raw: colText });
          }

          if (candidateNums.length >= 2) {
            let qty = 0;
            let rate = 0;
            let lineAmount = 0;
            let twoNumAmbiguous = false;

            if (candidateNums.length === 2) {
              if (headerHasNoRateOnlyTotal || activeHeaderMap?.hasNoRateOnlyTotal) {
                qty = candidateNums[0].num;
                rate = 0;
                lineAmount = candidateNums[1].num;
              } else {
                const res = disambiguateQtyAndRate(
                  candidateNums[0].num,
                  candidateNums[1].num,
                  candidateNums[0].raw,
                  candidateNums[1].raw,
                  false
                );
                qty = res.qty;
                rate = res.rate;
                twoNumAmbiguous = true;
              }
            } else {
              let found = false;
              for (let tIdx = candidateNums.length - 1; tIdx >= 0; tIdx--) {
                const candidateTotal = candidateNums[tIdx].num;
                for (let a = 0; a < tIdx; a++) {
                  for (let b = a + 1; b < tIdx; b++) {
                    const baseProd = candidateNums[a].num * candidateNums[b].num;
                    const inclProd = gstPct > 0 ? baseProd * (1 + gstPct / 100) : baseProd;
                    if (
                      Math.abs(baseProd - candidateTotal) < Math.max(3, candidateTotal * 0.05) ||
                      (gstPct > 0 && Math.abs(inclProd - candidateTotal) < Math.max(3, candidateTotal * 0.05))
                    ) {
                      const res = disambiguateQtyAndRate(
                        candidateNums[a].num,
                        candidateNums[b].num,
                        candidateNums[a].raw,
                        candidateNums[b].raw,
                        false
                      );
                      qty = res.qty;
                      rate = res.rate;
                      lineAmount = candidateTotal;
                      found = true;
                      break;
                    }
                  }
                  if (found) break;
                }
                if (found) break;
              }
              if (!found) {
                const res = disambiguateQtyAndRate(
                  candidateNums[0].num,
                  candidateNums[1].num,
                  candidateNums[0].raw,
                  candidateNums[1].raw,
                  false
                );
                qty = res.qty;
                rate = res.rate;
                lineAmount = candidateNums[candidateNums.length - 1].num;
              }
            }

            if (
              pushUnique(
                finalizeItemFromFields({
                  rawName: cols[startIdx],
                  qty,
                  rate,
                  unitStr: unit,
                  hsnCode: hsn,
                  lineGstPct: gstPct,
                  lineAmount,
                  twoNumTotalAmbiguous: twoNumAmbiguous,
                })
              )
            ) {
              continue;
            }
          }
        }
      }
    }

    // Strategy 2: Multi-line item (name on line i, numbers on line i+1)
    if (i < lines.length - 1) {
      const nextLine = lines[i + 1];
      if (!isExcludedLine(nextLine) && !isTableHeaderLine(nextLine)) {
        const nextTokens = nextLine.split(/\s{2,}|\t+|\||\s+/).map((t) => t.trim()).filter(Boolean);
        const hasLongWord = nextTokens.some(
          (t) =>
            t.length > 6 &&
            /[a-zA-Z]{3,}/.test(t) &&
            !/^(boxes|pcs|box|pc|nos|kg|kilo|bag|bags|pks|pack|pkt|units|ltr|litre|bottles|btl)$/i.test(
              t
            )
        );
        if (nextTokens.length >= 2 && !hasLongWord) {
          let hsn: string | undefined;
          let unit = "Units";
          const candidateNums: Array<{ num: number; raw: string }> = [];
          for (let n = 0; n < nextTokens.length; n++) {
            const tok = nextTokens[n];
            if (!hsn && n === 0 && /^\d{4,8}$/.test(tok)) {
              hsn = tok;
              continue;
            }
            if (/^[a-zA-Z]{2,8}$/.test(tok)) {
              unit = tok;
              continue;
            }
            const num = parseNumeric(tok);
            if (num > 0) candidateNums.push({ num, raw: tok });
          }
          if (candidateNums.length >= 2 && /[a-zA-Z]/.test(line)) {
            const res = disambiguateQtyAndRate(
              candidateNums[0].num,
              candidateNums[1].num,
              candidateNums[0].raw,
              candidateNums[1].raw,
              false
            );
            if (
              pushUnique(
                finalizeItemFromFields({
                  rawName: line,
                  qty: res.qty,
                  rate: res.rate,
                  unitStr: unit,
                  hsnCode: hsn,
                  lineAmount: candidateNums.length >= 3 ? candidateNums[candidateNums.length - 1].num : 0,
                })
              )
            ) {
              i++;
              continue;
            }
          }
        }
      }
    }

    // Strategy 3: Tagged key-value line
    const kwMatch = line.match(
      /(?:item|product|desc)?[:\s]*([A-Za-z0-9\s\.\-_/'"&]+?)(?:qty|quantity|count)[:\s]+(\d+(?:\.\d+)?)\s*([a-zA-Z]{2,6})?\s*(?:rate|price|cost|mrp)?[:\s]+(?:₹|rs\.?|inr)?\s*(\d+(?:,\d+)*(?:\.\d+)?)/i
    );
    if (kwMatch) {
      if (
        pushUnique(
          finalizeItemFromFields({
            rawName: kwMatch[1],
            qty: parseNumeric(kwMatch[2]),
            rate: parseNumeric(kwMatch[4]),
            unitStr: kwMatch[3] || "Pcs",
          })
        )
      ) {
        continue;
      }
    }

    // Strategy 4: Universal Right-Tail Numeric Tokenizer (handles single-spaced 2..6 numeric columns + % + currency!)
    const rawTokens = line.split(/\s+/).filter(Boolean);
    if (rawTokens.length >= 3) {
      const tailTokens: string[] = [];
      let nameCutoff = rawTokens.length;

      for (let t = rawTokens.length - 1; t >= 1; t--) {
        const tok = rawTokens[t];
        const prevTok = rawTokens[t - 1] || "";
        const isCurrencyPrefix = /^(?:₹|rs\.?|inr)$/i.test(tok);
        const isNumericToken = /^(?:₹|rs\.?|inr)?\s*\d+(?:,\d{2,3})*(?:\.\d{1,2})?(?:\/\-|%)?$/i.test(
          tok
        );
        const isQtyUnitCombined = /^\d+(?:\.\d+)?(?:pcs|nos|kg|gm|bag|bags|box|pkt|pks|ltr|ml|btl)$/i.test(
          tok
        );
        const isUnitToken =
          /^(?:boxes|box|pcs|pc|nos|kg|kilo|gm|gram|bag|bags|pkt|pks|pk|pack|pouch|ltr|liter|litre|btl|bottles?|tin|can|jar|doz|dozen|units?)$/i.test(
            tok
          ) && t > 1;

        if (isCurrencyPrefix && tailTokens.length > 0) {
          tailTokens[0] = `${tok} ${tailTokens[0]}`;
          nameCutoff = t;
        } else if (isNumericToken || isQtyUnitCombined) {
          // Guard against stealing trailing weight/size inside product name like "10 kg" when no numbers exist after
          const combined = isUnitToken || (isNumericToken && /^(?:kg|g|gm|ml|ltr|l|pack|pk)$/i.test(prevTok));
          if (tailTokens.length === 0 && !isNumericToken && !isQtyUnitCombined) break;
          void combined;
          tailTokens.unshift(tok);
          nameCutoff = t;
        } else if (isUnitToken && tailTokens.length > 0) {
          tailTokens.unshift(tok);
          nameCutoff = t;
        } else {
          break;
        }
      }

      if (tailTokens.length >= 2 && nameCutoff >= 1) {
        const rawNameTokens = rawTokens.slice(0, nameCutoff);
        if (rawNameTokens.length >= 2 && /^\d{1,3}$/.test(rawNameTokens[0]) && /^(?:\d+[\t\s]{2,}|\d+\t)/.test(line)) {
          rawNameTokens.shift();
        }
        // Strip leading HSN from numeric tail if HSN was captured into tailTokens (4-8 integer at start of tail!)
        let extractedHsn: string | undefined;
        if (
          rawNameTokens.length >= 1 &&
          /^\d{4,8}$/.test(tailTokens[0]) &&
          tailTokens.length >= 3
        ) {
          extractedHsn = tailTokens.shift();
        }

        const candidateNums: Array<{ num: number; raw: string }> = [];
        let unitTok = headerUnitHint || "Units";
        let gstPct = 0;

        for (let k = 0; k < tailTokens.length; k++) {
          const tok = tailTokens[k];
          if (/%$/.test(tok)) {
            const p = parseNumeric(tok);
            if (p > 0 && isStandardIndianGstSlab(p) && gstPct === 0) gstPct = p;
            continue;
          }
          if (/^[a-zA-Z]+$/.test(tok)) {
            unitTok = tok;
            continue;
          }
          const qInline = parseQtyAndInlineUnit(tok);
          if (qInline.unit && qInline.qty > 0) {
            unitTok = qInline.unit;
            candidateNums.push({ num: qInline.qty, raw: `${qInline.qty} ${qInline.unit}` });
            continue;
          }
          const nextIsUnit = k + 1 < tailTokens.length && /^[a-zA-Z]+$/.test(tailTokens[k + 1]);
          const n = parseNumeric(tok);
          if (n > 0) {
            candidateNums.push({
              num: n,
              raw: nextIsUnit ? `${tok} ${tailTokens[k + 1]}` : tok,
            });
          }
        }

        const candidateName = rawNameTokens.join(" ").trim();
        if (candidateNums.length >= 2 && /[a-zA-Z]{2,}/.test(candidateName)) {
          let qty = 0;
          let rate = 0;
          let lineAmount = 0;
          let twoNumAmbiguous = false;

          if (candidateNums.length === 2) {
            if (headerHasNoRateOnlyTotal) {
              qty = candidateNums[0].num;
              rate = 0;
              lineAmount = candidateNums[1].num;
            } else {
              const res = disambiguateQtyAndRate(
                candidateNums[0].num,
                candidateNums[1].num,
                candidateNums[0].raw,
                candidateNums[1].raw,
                false
              );
              qty = res.qty;
              rate = res.rate;
              twoNumAmbiguous = true;
            }
          } else {
            let found = false;
            for (let tIdx = candidateNums.length - 1; tIdx >= 2; tIdx--) {
              const totalCand = candidateNums[tIdx].num;
              for (let a = 0; a < tIdx; a++) {
                for (let b = a + 1; b < tIdx; b++) {
                  const baseProd = candidateNums[a].num * candidateNums[b].num;
                  const inclProd = gstPct > 0 ? baseProd * (1 + gstPct / 100) : baseProd;
                  if (
                    Math.abs(baseProd - totalCand) < Math.max(3, totalCand * 0.05) ||
                    (gstPct > 0 && Math.abs(inclProd - totalCand) < Math.max(3, totalCand * 0.05))
                  ) {
                    const res = disambiguateQtyAndRate(
                      candidateNums[a].num,
                      candidateNums[b].num,
                      candidateNums[a].raw,
                      candidateNums[b].raw,
                      false
                    );
                    qty = res.qty;
                    rate = res.rate;
                    lineAmount = totalCand;
                    found = true;
                    break;
                  }
                }
                if (found) break;
              }
              if (found) break;
            }
            if (!found) {
              const res = disambiguateQtyAndRate(
                candidateNums[0].num,
                candidateNums[1].num,
                candidateNums[0].raw,
                candidateNums[1].raw,
                false
              );
              qty = res.qty;
              rate = res.rate;
              lineAmount = candidateNums[candidateNums.length - 1].num;
            }
          }

          if (
            pushUnique(
              finalizeItemFromFields({
                rawName: candidateName,
                qty,
                rate,
                unitStr: unitTok,
                hsnCode: extractedHsn,
                lineGstPct: gstPct,
                lineAmount,
                twoNumTotalAmbiguous: twoNumAmbiguous,
              })
            )
          ) {
            continue;
          }
        }
      }
    }
  }

  return items;
}

/**
 * Full invoice parsing entry point supporting both PDF coordinate rows and raw text.
 */
export function parseInvoiceDocument(
  rawText: string,
  pdfRows?: PdfRow[]
): {
  invoiceNumber?: string;
  supplierName?: string;
  date?: string;
  items: ExtractedInvoiceItem[];
  summary: InvoiceFinancialSummary;
} {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let invoiceNumber: string | undefined;
  let supplierName: string | undefined;
  let date: string | undefined;

  const headerLines = lines.slice(0, 25);
  for (const line of headerLines) {
    // Process tab-separated segments separately so right-column "Invoice No:" doesn't pollute supplierName
    const segments = line.split("\t").map((s) => s.trim()).filter(Boolean);
    for (const seg of segments) {
      if (!invoiceNumber) {
        const invMatch = seg.match(
          /\b(?:Invoice|Bill|Inv|Challan|Receipt)\s*(?:No|Num|Number|#|\.)\s*[:\-#]?\s*([A-Za-z0-9\-_/]{2,30})\b/i
        );
        if (invMatch && !invMatch[1].toLowerCase().includes("invoice")) {
          invoiceNumber = invMatch[1].trim();
        }
      }
      if (!date) {
        const dateMatch = seg.match(
          /(?:Date|Dated|Bill Date|Inv Date)\s*[:\-]?\s*(\d{1,2}[-/\.]\d{1,2}[-/\.]\d{2,4}|\d{4}[-/\.]\d{1,2}[-/\.]\d{1,2})/i
        );
        if (dateMatch) date = dateMatch[1].trim();
      }
      if (!supplierName) {
        const supMatch = seg.match(
          /(?:Supplier|Vendor|Seller|From|M\/s|M\/S)\s*[:\-]?\s*([A-Za-z0-9\s\.\-_&]{3,60})/i
        );
        if (supMatch) {
          supplierName = supMatch[1].trim();
        } else if (
          !/tax|invoice|bill|gstin|pan|original|duplicate|gst|page|to:|buyer:|consignee:|customer:|sl\s*no|date|description|particulars|hsn|qty|rate/i.test(
            seg
          ) &&
          seg.length >= 3 &&
          seg.length <= 50 &&
          /[a-zA-Z]/.test(seg)
        ) {
          supplierName = seg.replace(/^[0-9\.\-\s]+/, "").trim();
        }
      }
    }
  }

  // Prefer coordinate-aware table extraction when PDF rows exist; cross-check with text parser if coordinate misses items
  const summary = extractInvoiceFinancialSummary(rawText, pdfRows);

  let internalItems: InternalItem[] = [];
  if (pdfRows && pdfRows.length > 0) {
    internalItems = extractFromCoordinateRows(pdfRows);
  }
  const textFallbackItems = extractFromTextLines(rawText);
  if (internalItems.length === 0) {
    internalItems = textFallbackItems;
  } else if (
    textFallbackItems.length > internalItems.length &&
    summary.subtotal > 0
  ) {
    const coordSum = internalItems.reduce(
      (s, it) => s + (it.lineSubtotal ?? it.quantity * it.baseCostPrice),
      0
    );
    const textSum = textFallbackItems.reduce(
      (s, it) => s + (it.lineSubtotal ?? it.quantity * it.baseCostPrice),
      0
    );
    const coordDiff = Math.abs(coordSum - summary.subtotal);
    const textDiff = Math.abs(textSum - summary.subtotal);
    if (textDiff < coordDiff * 0.5 && coordDiff > Math.max(10, summary.subtotal * 0.1)) {
      internalItems = textFallbackItems;
    }
  }

  // If 2-number headerless lines parsed (Qty + Sub Total) instead of (Qty + Rate), recover per-box/piece rate cleanly via bill summary
  if (
    internalItems.some((it) => it.twoNumTotalAmbiguous) &&
    (summary.subtotal > 0 || summary.grandTotal > 0)
  ) {
    const rawSum = internalItems.reduce(
      (sum, it) => sum + (it.lineSubtotal ?? it.quantity * it.baseCostPrice),
      0
    );
    const dividedSum = internalItems.reduce(
      (sum, it) =>
        sum +
        (it.twoNumTotalAmbiguous && it.quantity > 0
          ? it.baseCostPrice
          : it.lineSubtotal ?? it.quantity * it.baseCostPrice),
      0
    );
    const targetRef = summary.subtotal > 0 ? summary.subtotal : summary.grandTotal;
    const rawClose =
      Math.abs(rawSum - targetRef) <= Math.max(5, targetRef * 0.05) ||
      (summary.grandTotal > 0 &&
        Math.abs(rawSum - summary.grandTotal) <= Math.max(5, summary.grandTotal * 0.05));
    const divClose =
      (summary.subtotal > 0 &&
        Math.abs(dividedSum - summary.subtotal) <= Math.max(5, summary.subtotal * 0.05)) ||
      (summary.grandTotal > 0 &&
        Math.abs(dividedSum - summary.grandTotal) <= Math.max(5, summary.grandTotal * 0.05));

    if (!rawClose && divClose) {
      for (const it of internalItems) {
        if (it.twoNumTotalAmbiguous && it.quantity > 0) {
          const itemSum = it.baseCostPrice;
          it.lineSubtotal = itemSum;
          it.baseCostPrice = Math.round((itemSum / it.quantity) * 100) / 100;
          if ((it.pendingLineGstPct || 0) === 0 && (it.lineTaxTotal || 0) === 0) {
            it.costPrice = it.baseCostPrice;
          }
        }
      }
    }
  }

  // Allocate GST cleanly without double counting
  const totalItemsBaseAmount = internalItems.reduce(
    (sum, it) => sum + (it.lineSubtotal ?? it.quantity * it.baseCostPrice),
    0
  );
  let hasLineLevelTaxes = internalItems.some((it) => (it.lineTaxTotal || 0) > 0);

  // Anti-double-count check: if item row rates/totals ALREADY sum up to Grand Total (incl. GST)
  const itemsAlreadyIncludeTax =
    !hasLineLevelTaxes &&
    summary.grandTotal > 0 &&
    summary.totalTax > 0 &&
    totalItemsBaseAmount > 0 &&
    Math.abs(totalItemsBaseAmount - summary.grandTotal) <= Math.max(5, summary.grandTotal * 0.02) &&
    summary.grandTotal > summary.subtotal + 1;

  // Apply deferred line GST% when row totals were pre-tax and summary didn't already get counted
  if (
    !itemsAlreadyIncludeTax &&
    internalItems.some((it) => (it.pendingLineGstPct || 0) > 0)
  ) {
    const expectedPendingTax = internalItems.reduce((s, it) => {
      if ((it.lineTaxTotal || 0) > 0) return s + (it.lineTaxTotal || 0);
      if ((it.pendingLineGstPct || 0) > 0) {
        const sub = it.lineSubtotal ?? it.quantity * it.baseCostPrice;
        return s + (sub * (it.pendingLineGstPct || 0)) / 100;
      }
      return s;
    }, 0);

    const hasExplicitTaxableCol = internalItems.some((it) => (it.lineTaxable || 0) > 0);
    const matchesSummaryTax =
      summary.totalTax > 0 &&
      Math.abs(expectedPendingTax - summary.totalTax) <= Math.max(5, summary.totalTax * 0.1);

    if ((summary.totalTax === 0 || matchesSummaryTax || hasExplicitTaxableCol) && expectedPendingTax > 0) {
      for (const it of internalItems) {
        if ((it.lineTaxTotal || 0) === 0 && (it.pendingLineGstPct || 0) > 0) {
          const sub = it.lineSubtotal ?? it.quantity * it.baseCostPrice;
          const taxTot = Math.round(sub * ((it.pendingLineGstPct || 0) / 100) * 100) / 100;
          it.lineTaxTotal = taxTot;
          it.taxAmount = Math.round((taxTot / it.quantity) * 100) / 100;
          it.costPrice = Math.round(((sub + taxTot) / it.quantity) * 100) / 100;
          it.taxRate = it.pendingLineGstPct;
        }
      }
      hasLineLevelTaxes = internalItems.some((it) => (it.lineTaxTotal || 0) > 0);
    }
  }

  let effectiveTaxToAllocate = 0;
  if (!hasLineLevelTaxes) {
    if (summary.totalTax > 0) {
      effectiveTaxToAllocate = summary.totalTax;
    } else if (
      summary.grandTotal > 0 &&
      summary.subtotal > 0 &&
      summary.grandTotal > summary.subtotal + 0.5
    ) {
      effectiveTaxToAllocate = Math.round((summary.grandTotal - summary.subtotal) * 100) / 100;
    } else if (
      summary.grandTotal > 0 &&
      totalItemsBaseAmount > 0 &&
      summary.grandTotal > totalItemsBaseAmount + 1
    ) {
      effectiveTaxToAllocate =
        Math.round((summary.grandTotal - totalItemsBaseAmount) * 100) / 100;
    }
  }

  let isAmbiguous = false;
  let ambiguityReason = "";

  if (summary.grandTotal > 0 && summary.subtotal > 0 && summary.totalTax > 0) {
    const expectedTotal = summary.subtotal + summary.totalTax;
    if (Math.abs(summary.grandTotal - expectedTotal) > Math.max(5, summary.grandTotal * 0.01)) {
      isAmbiguous = true;
      ambiguityReason = `Invoice summary mismatch: Grand Total (₹${summary.grandTotal}) ≠ Subtotal + Tax (₹${expectedTotal}). Please verify item costs.`;
    }
  }

  if (
    !itemsAlreadyIncludeTax &&
    totalItemsBaseAmount > 0 &&
    summary.subtotal > 0 &&
    Math.abs(totalItemsBaseAmount - summary.subtotal) > Math.max(5, summary.subtotal * 0.25)
  ) {
    isAmbiguous = true;
    ambiguityReason = `Extracted items base total (₹${Math.round(totalItemsBaseAmount)}) differs from invoice subtotal (₹${summary.subtotal}). Please verify item costs.`;
  }

  const finalItems: ExtractedInvoiceItem[] = internalItems.map((it) => {
    let baseCostPrice = it.baseCostPrice;
    let costPrice = it.costPrice;
    let taxAmount = it.taxAmount || 0;
    let taxRate = it.taxRate || 0;
    const itemBaseExact = it.lineSubtotal ?? it.quantity * it.baseCostPrice;

    if (hasLineLevelTaxes && (it.lineTaxTotal || 0) > 0) {
      // Keep exact line-level GST inclusive cost calculated in finalizeItemFromFields
      costPrice = it.costPrice;
    } else if (hasLineLevelTaxes) {
      // Zero-tax item in a mixed-rate invoice
      costPrice = it.costPrice;
    } else if (itemsAlreadyIncludeTax && summary.subtotal > 0) {
      const ratio = summary.totalTax / summary.subtotal;
      const exactInclUnit = itemBaseExact / it.quantity;
      const preTax = Math.round((exactInclUnit / (1 + ratio)) * 100) / 100;
      costPrice = Math.round(exactInclUnit * 100) / 100;
      baseCostPrice = preTax;
      taxAmount = Math.round((costPrice - preTax) * 100) / 100;
      taxRate = Math.round(ratio * 1000) / 10;
    } else if (effectiveTaxToAllocate > 0 && totalItemsBaseAmount > 0) {
      const allocatedTax = (itemBaseExact / totalItemsBaseAmount) * effectiveTaxToAllocate;
      const inclusiveCost =
        Math.round(((itemBaseExact + allocatedTax) / it.quantity) * 100) / 100;
      costPrice = inclusiveCost;
      taxAmount = Math.max(0, Math.round((inclusiveCost - baseCostPrice) * 100) / 100);
      taxRate =
        itemBaseExact > 0
          ? Math.round((allocatedTax / itemBaseExact) * 100 * 10) / 10
          : 0;
    }

    const out: ExtractedInvoiceItem = {
      name: it.name,
      sku: it.sku,
      quantity: it.quantity,
      unit: it.unit,
      baseCostPrice,
      costPrice,
      taxAmount,
      taxRate,
      suggestedSellingPrice: Math.max(
        Math.round(costPrice * 1.25),
        Math.round(costPrice + 1)
      ),
      hsn: it.hsn,
    };
    if (isAmbiguous) {
      out.requiresReview = true;
      out.reviewReason = ambiguityReason;
    }
    return out;
  });

  return {
    invoiceNumber: invoiceNumber || `INV-${Date.now().toString().slice(-6)}`,
    supplierName: supplierName || "Supplier Invoice",
    date: date || new Date().toISOString().split("T")[0],
    items: finalItems,
    summary,
  };
}
