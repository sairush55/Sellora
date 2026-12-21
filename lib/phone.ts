export interface NormalizedPhoneResult {
  digits: string;
  isValid: boolean;
  error?: string;
}

/**
 * Strips spaces, hyphens, parentheses, leading 0s, and India +91/91 prefixes
 * when the resulting number has >10 digits so 10-digit numbers like 9123456789 stay intact.
 */
export function stripIndianPhonePrefixes(raw?: string): string {
  let digits = (raw || "").replace(/\D+/g, "");
  let guard = 0;
  while (digits.length > 10 && guard < 6) {
    guard++;
    if (digits.startsWith("0")) {
      digits = digits.slice(1);
    } else if (digits.startsWith("91")) {
      digits = digits.slice(2);
    } else {
      break;
    }
  }
  return digits;
}

export function normalizeIndianPhone(raw?: string): NormalizedPhoneResult {
  const cleaned = stripIndianPhonePrefixes(raw);
  if (!cleaned) {
    return { digits: "", isValid: false, error: "Enter a 10-digit Indian mobile number." };
  }
  if (!/^[6-9]\d{9}$/.test(cleaned)) {
    return {
      digits: cleaned,
      isValid: false,
      error: "Enter a valid 10-digit Indian mobile number starting with 6–9.",
    };
  }
  return { digits: cleaned, isValid: true };
}

/**
 * Extracts normalized search digits from partial input (including partial +91 or leading 0).
 */
export function getPhoneSearchDigits(rawQuery: string): string {
  const trimmed = rawQuery.trim();
  const withoutPlus = trimmed.replace(/^\+91[\s\-]*/, "");
  let digits = withoutPlus.replace(/\D+/g, "");
  if (digits.startsWith("0")) {
    digits = digits.replace(/^0+/, "");
  } else if (digits.length > 10 && digits.startsWith("91")) {
    digits = stripIndianPhonePrefixes(digits);
  }
  return digits;
}

export function isValidCustomerName(name?: string): boolean {
  return (name || "").trim().length >= 2;
}
