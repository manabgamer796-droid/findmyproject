// Smart Product Match: decides whether a listing is the same product, from evidence only.

export interface MatchSubject {
  brand: string;
  modelNumber: string;
  gtin: string | null;
  title: string;
}

export type MatchVerdict = "match" | "possible" | "different";

export interface MatchEvidence {
  label: string;
  outcome: "supports" | "conflicts" | "neutral";
  detail: string;
}

export interface MatchResult {
  verdict: MatchVerdict;
  confidence: number;
  evidence: MatchEvidence[];
}

const norm = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
const tokens = (s: string): Set<string> =>
  new Set(s.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 1));

export function titleSimilarity(a: string, b: string): number {
  const ta = tokens(a);
  const tb = tokens(b);
  if (ta.size === 0 || tb.size === 0) return 0;
  let shared = 0;
  ta.forEach((t) => {
    if (tb.has(t)) shared++;
  });
  return shared / (ta.size + tb.size - shared);
}

export function matchListing(product: MatchSubject, listing: MatchSubject): MatchResult {
  const evidence: MatchEvidence[] = [];
  let score = 0;
  let conflict = false;

  const brandSame = norm(product.brand) === norm(listing.brand);
  evidence.push({
    label: "Brand",
    outcome: brandSame ? "supports" : "conflicts",
    detail: brandSame ? `Both are ${product.brand}` : `${product.brand} vs ${listing.brand}`,
  });
  if (brandSame) score += 0.2;
  else conflict = true;

  const modelSame = norm(product.modelNumber) === norm(listing.modelNumber);
  evidence.push({
    label: "Model number",
    outcome: modelSame ? "supports" : "conflicts",
    detail: modelSame ? product.modelNumber : `${product.modelNumber} vs ${listing.modelNumber}`,
  });
  if (modelSame) score += 0.4;
  else conflict = true;

  if (product.gtin && listing.gtin) {
    const same = product.gtin === listing.gtin;
    evidence.push({
      label: "Barcode (GTIN)",
      outcome: same ? "supports" : "conflicts",
      detail: same ? product.gtin : "Barcodes differ",
    });
    if (same) score += 0.25;
    else conflict = true;
  } else {
    evidence.push({ label: "Barcode (GTIN)", outcome: "neutral", detail: "Not provided by the listing" });
  }

  const sim = titleSimilarity(product.title, listing.title);
  evidence.push({
    label: "Title similarity",
    outcome: sim >= 0.5 ? "supports" : "neutral",
    detail: `${Math.round(sim * 100)}% of words in common`,
  });
  score += sim * 0.15;

  // A similar title never outweighs a conflicting brand, model or barcode.
  const confidence = Math.min(1, conflict ? Math.min(score, 0.45) : score);
  const verdict: MatchVerdict = conflict ? "different" : confidence >= 0.7 ? "match" : "possible";
  return { verdict, confidence, evidence };
}
