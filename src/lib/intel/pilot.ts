// Pilot Score: an explainable opportunity score built only from available evidence.
import { calculateCosts, emptyCostInputs } from "@/lib/intel/cost";

export interface PilotEvidence {
  unitCost: number | null;
  shippingPerUnit: number | null;
  otherCostsPerUnit: number | null;
  targetPrice: number | null;
  competitorMedianPrice: number | null;
  competitorCount: number | null;
  /** Demand signal on a 0 to 100 scale. */
  demandIndex: number | null;
  /** Share of supplier verification checks that are verified, 0 to 1. */
  supplierVerifiedShare: number | null;
  /** Market suitability on a 0 to 100 scale. */
  marketFit: number | null;
}

export type PilotComponentKey =
  "price" | "demand" | "competition" | "supplier" | "shipping" | "expenses" | "market";

export interface PilotComponent {
  key: PilotComponentKey;
  label: string;
  weight: number;
  /** 0 to 100, or null when the evidence is missing. */
  score: number | null;
  detail: string;
}

export interface PilotScore {
  /** Null when required evidence is missing. */
  score: number | null;
  components: PilotComponent[];
  positives: string[];
  risks: string[];
  missing: string[];
  explanation: string;
}

/** Demand and price evidence are required, and at least this many components overall. */
export const PILOT_MIN_COMPONENTS = 5;
const REQUIRED: PilotComponentKey[] = ["price", "demand"];

const clamp = (n: number): number => Math.max(0, Math.min(100, Math.round(n)));

export function computePilotScore(e: PilotEvidence): PilotScore {
  const components: PilotComponent[] = [];

  const price =
    e.targetPrice !== null && e.competitorMedianPrice !== null && e.competitorMedianPrice > 0
      ? clamp(50 + ((e.competitorMedianPrice - e.targetPrice) / e.competitorMedianPrice) * 200)
      : null;
  components.push({
    key: "price",
    label: "Price competitiveness",
    weight: 0.2,
    score: price,
    detail:
      price === null
        ? "Needs a target price and competitor prices"
        : "Target price against the median competitor price",
  });

  components.push({
    key: "demand",
    label: "Demand signals",
    weight: 0.2,
    score: e.demandIndex === null ? null : clamp(e.demandIndex),
    detail: e.demandIndex === null ? "No demand signal available" : "Demand index for the category and region",
  });

  components.push({
    key: "competition",
    label: "Competition",
    weight: 0.15,
    score: e.competitorCount === null ? null : clamp(100 - e.competitorCount * 7),
    detail:
      e.competitorCount === null
        ? "Competitor listings not available"
        : `${e.competitorCount} competing listings found`,
  });

  components.push({
    key: "supplier",
    label: "Supplier evidence",
    weight: 0.15,
    score: e.supplierVerifiedShare === null ? null : clamp(e.supplierVerifiedShare * 100),
    detail:
      e.supplierVerifiedShare === null
        ? "No supplier linked"
        : "Share of supplier checks with verified evidence",
  });

  const shipping =
    e.shippingPerUnit !== null && e.targetPrice !== null && e.targetPrice > 0
      ? clamp(100 - (e.shippingPerUnit / e.targetPrice) * 400)
      : null;
  components.push({
    key: "shipping",
    label: "Shipping costs",
    weight: 0.1,
    score: shipping,
    detail: shipping === null ? "Shipping cost not available" : "Shipping as a share of the target price",
  });

  let expenses: number | null = null;
  if (e.unitCost !== null && e.targetPrice !== null && e.targetPrice > 0) {
    const result = calculateCosts({
      ...emptyCostInputs,
      purchaseCost: e.unitCost,
      shipping: e.shippingPerUnit ?? 0,
      operatingCosts: e.otherCostsPerUnit ?? 0,
      sellingPrice: e.targetPrice,
    });
    expenses = result.margin === null ? null : clamp(result.margin * 250);
  }
  components.push({
    key: "expenses",
    label: "Costs and estimated margin",
    weight: 0.1,
    score: expenses,
    detail: expenses === null ? "Unit cost not available" : "Estimated margin after known costs",
  });

  components.push({
    key: "market",
    label: "Market suitability",
    weight: 0.1,
    score: e.marketFit === null ? null : clamp(e.marketFit),
    detail: e.marketFit === null ? "No market research available" : "Fit with the selected market",
  });

  const available = components.filter((c) => c.score !== null);
  const missing = components.filter((c) => c.score === null).map((c) => c.label);
  const requiredMissing = components.filter((c) => REQUIRED.includes(c.key) && c.score === null);
  const positives = available.filter((c) => (c.score ?? 0) >= 65).map((c) => `${c.label}: ${c.detail}`);
  const risks = available.filter((c) => (c.score ?? 0) < 40).map((c) => `${c.label}: ${c.detail}`);

  if (requiredMissing.length > 0 || available.length < PILOT_MIN_COMPONENTS) {
    return {
      score: null,
      components,
      positives,
      risks,
      missing,
      explanation:
        requiredMissing.length > 0
          ? `No score: ${requiredMissing.map((c) => c.label.toLowerCase()).join(" and ")} evidence is required.`
          : `No score: only ${available.length} of ${components.length} evidence areas are available, and ${PILOT_MIN_COMPONENTS} are needed.`,
    };
  }

  const weightSum = available.reduce((sum, c) => sum + c.weight, 0);
  const score = Math.round(available.reduce((sum, c) => sum + (c.score ?? 0) * c.weight, 0) / weightSum);
  return {
    score,
    components,
    positives,
    risks,
    missing,
    explanation: `Weighted average of ${available.length} evidence areas${missing.length > 0 ? `; ${missing.length} missing and left out` : ""}. The score describes the evidence and is not a profit forecast.`,
  };
}
