// Barcode (GTIN) validation: GTIN-8, UPC-A (12), EAN-13 and GTIN-14 share one check-digit rule.

export function gtinCheckDigit(body: string): number {
  let sum = 0;
  const digits = body.split("").reverse();
  digits.forEach((d, i) => {
    sum += Number(d) * (i % 2 === 0 ? 3 : 1);
  });
  return (10 - (sum % 10)) % 10;
}

export type GtinCheck = { valid: true; gtin: string; kind: string } | { valid: false; reason: string };

const KINDS: Record<number, string> = { 8: "GTIN-8", 12: "UPC-A", 13: "EAN-13", 14: "GTIN-14" };

export function validateGtin(raw: string): GtinCheck {
  const gtin = raw.replace(/[\s-]/g, "");
  if (gtin === "") return { valid: false, reason: "Enter a barcode number." };
  if (!/^\d+$/.test(gtin)) return { valid: false, reason: "A barcode contains digits only." };
  const kind = KINDS[gtin.length];
  if (!kind) return { valid: false, reason: "A barcode has 8, 12, 13 or 14 digits." };
  const expected = gtinCheckDigit(gtin.slice(0, -1));
  if (expected !== Number(gtin.slice(-1))) {
    return { valid: false, reason: "The last digit does not match the check digit, so the number was mistyped." };
  }
  return { valid: true, gtin, kind };
}
