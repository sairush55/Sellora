/**
 * Zero-dependency Code-128B SVG Barcode Generator
 * Encodes standard printable ASCII (32-126) for SKUs like ATT-10K-01 or 8901234567890.
 */

// Complete Code 128 pattern table (107 entries: 0-105 symbols + 106 STOP)
// Each string has 6 digits representing bar/space widths (last STOP has 7 digits: 2331112)
const CODE128_PATTERNS: string[] = [
  "212222", "222122", "222221", "121223", "121322", "131222", "122213", "122312",
  "132212", "221213", "221312", "231212", "112232", "122132", "122231", "113222",
  "123122", "123221", "223211", "221132", "221231", "213212", "223112", "312131",
  "311222", "321122", "321221", "312212", "322112", "322211", "212123", "212321",
  "232121", "111323", "131123", "131321", "112313", "132113", "132311", "211313",
  "231113", "231311", "112133", "112331", "132131", "113123", "113321", "133121",
  "313121", "211331", "231131", "213113", "213311", "213131", "311123", "311321",
  "331121", "312113", "312311", "332111", "314111", "221411", "431111", "111224",
  "111422", "121124", "121421", "141122", "141221", "112214", "112412", "122114",
  "122411", "142112", "142211", "241211", "221114", "413111", "241112", "134111",
  "111242", "121142", "121241", "114212", "124112", "124211", "411212", "421112",
  "421211", "212141", "214121", "412121", "111143", "111341", "131141", "114113",
  "114311", "411113", "411311", "113141", "114131", "311141", "411131", "211412",
  "211214", "211232", "2331112",
];

const START_B = 104;
const STOP_CODE = 106;

export interface BarcodeSvgData {
  text: string;
  totalWidth: number;
  bars: Array<{ x: number; width: number }>;
}

export function encodeCode128B(rawText: string): BarcodeSvgData {
  const cleanText = (rawText || "SKU-001")
    .trim()
    .replace(/[^\x20-\x7E]/g, "")
    .slice(0, 32) || "SKU-001";

  const codes: number[] = [START_B];
  let checksum = START_B;

  for (let i = 0; i < cleanText.length; i++) {
    const code = cleanText.charCodeAt(i) - 32;
    codes.push(code);
    checksum += code * (i + 1);
  }

  codes.push(checksum % 103);
  codes.push(STOP_CODE);

  const quietZone = 8;
  let x = quietZone;
  const bars: Array<{ x: number; width: number }> = [];

  for (const symbol of codes) {
    const pattern = CODE128_PATTERNS[symbol] || CODE128_PATTERNS[0];
    for (let i = 0; i < pattern.length; i++) {
      const w = Number(pattern[i]);
      // Even indices in Code-128 pattern are black bars; odd indices are spaces
      if (i % 2 === 0) {
        bars.push({ x, width: w });
      }
      x += w;
    }
  }

  return {
    text: cleanText,
    totalWidth: x + quietZone,
    bars,
  };
}
