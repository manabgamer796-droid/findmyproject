// Reads a plain-language product request: what the product is, which brand and what budget.
export interface ParsedQuery {
  /** The product words left once brand and budget are taken out. */
  text: string;
  brand: string | null;
  min: number | null;
  max: number | null;
  /** ISO currency code named in the request, if any. */
  currency: string | null;
}

const CUR = "(?:aed|usd|eur|gbp|sar|inr|dhs?|dirhams?)";
const NUM = "(\\d[\\d,]*(?:\\.\\d+)?)";
const AMOUNT = `(?:${CUR}\\s*)?${NUM}(?:\\s*${CUR}\\b)?`;
const RANGE = new RegExp(`(?:between|from)\\s+${AMOUNT}\\s*(?:and|to|-|–)\\s*${AMOUNT}`, "i");
const BARE_RANGE = new RegExp(`${CUR}\\s*${NUM}\\s*(?:-|–|to)\\s*(?:${CUR}\\s*)?${NUM}`, "i");
const MAX = new RegExp(`(?:under|below|less than|cheaper than|up to|max(?:imum)?(?: of)?)\\s+${AMOUNT}`, "i");
const MIN = new RegExp(`(?:over|above|more than|at least|min(?:imum)?(?: of)?)\\s+${AMOUNT}`, "i");
const FILLER = new Set(["find", "me", "show", "search", "for", "a", "an", "the", "some", "please", "i", "want", "need", "looking", "get", "buy", "with", "in", "of", "priced", "costing", "budget"]);

const num = (s: string | undefined): number | null => {
  if (!s) return null;
  const n = Number(s.replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
};

export function parseSearchQuery(raw: string, knownBrands: string[] = []): ParsedQuery {
  let rest = raw.trim();
  let min: number | null = null;
  let max: number | null = null;

  const cur = /\b(aed|usd|eur|gbp|sar|inr|dhs?|dirhams?)\b/i.exec(rest)?.[1]?.toLowerCase() ?? null;
  const currency = cur === null ? null : cur.startsWith("d") ? "AED" : cur.toUpperCase();

  const range = RANGE.exec(rest) ?? BARE_RANGE.exec(rest);
  if (range) {
    const a = num(range[1]);
    const b = num(range[2]);
    if (a !== null && b !== null) {
      min = Math.min(a, b);
      max = Math.max(a, b);
      rest = rest.replace(range[0], " ");
    }
  }
  const hi = MAX.exec(rest);
  if (hi && max === null) {
    max = num(hi[1]);
    rest = rest.replace(hi[0], " ");
  }
  const lo = MIN.exec(rest);
  if (lo && min === null) {
    min = num(lo[1]);
    rest = rest.replace(lo[0], " ");
  }

  let brand: string | null = null;
  for (const b of knownBrands) {
    const re = new RegExp(`(?:\\b(?:from|by)\\s+)?\\b${b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if (re.test(rest)) {
      brand = b;
      rest = rest.replace(re, " ");
      break;
    }
  }
  if (brand === null) {
    const named = /\b(?:from|by)\s+([A-Z][\w&'-]*)/.exec(rest);
    if (named?.[1]) {
      brand = named[1];
      rest = rest.replace(named[0], " ");
    }
  }

  const text = rest
    .replace(/[.,;:!?]+/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 0 && !FILLER.has(w.toLowerCase()))
    .join(" ");
  return { text, brand, min, max, currency };
}
