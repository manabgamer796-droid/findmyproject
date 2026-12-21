// Full cost calculator. Percent fees are charged on the selling price, per unit.

export interface CostInputs {
  purchaseCost: number;
  shipping: number;
  customsDutyPct: number;
  taxPct: number;
  marketplaceFeePct: number;
  paymentFeePct: number;
  packaging: number;
  operatingCosts: number;
  sellingPrice: number;
}

export interface CostResult {
  customsDuty: number;
  taxes: number;
  marketplaceFees: number;
  paymentFees: number;
  totalCost: number;
  revenue: number;
  grossProfit: number;
  /** Profit as a share of the selling price; null when the selling price is zero. */
  margin: number | null;
  /** Lowest selling price that covers every cost; null when fees take 100% or more. */
  breakEvenPrice: number | null;
}

export const emptyCostInputs: CostInputs = {
  purchaseCost: 0,
  shipping: 0,
  customsDutyPct: 0,
  taxPct: 0,
  marketplaceFeePct: 0,
  paymentFeePct: 0,
  packaging: 0,
  operatingCosts: 0,
  sellingPrice: 0,
};

const round2 = (n: number): number => Math.round(n * 100) / 100;

/**
 * Assumptions: customs duty is charged on purchase cost plus shipping; tax is charged on
 * purchase cost, shipping and duty; marketplace and payment fees are a share of the selling
 * price. All amounts are per unit in one currency.
 */
export function calculateCosts(input: CostInputs): CostResult {
  const customsDuty = (input.purchaseCost + input.shipping) * (input.customsDutyPct / 100);
  const taxes = (input.purchaseCost + input.shipping + customsDuty) * (input.taxPct / 100);
  const fixedCosts =
    input.purchaseCost + input.shipping + customsDuty + taxes + input.packaging + input.operatingCosts;
  const feeRate = (input.marketplaceFeePct + input.paymentFeePct) / 100;
  const marketplaceFees = input.sellingPrice * (input.marketplaceFeePct / 100);
  const paymentFees = input.sellingPrice * (input.paymentFeePct / 100);
  const totalCost = fixedCosts + marketplaceFees + paymentFees;
  const revenue = input.sellingPrice;
  const grossProfit = revenue - totalCost;
  return {
    customsDuty: round2(customsDuty),
    taxes: round2(taxes),
    marketplaceFees: round2(marketplaceFees),
    paymentFees: round2(paymentFees),
    totalCost: round2(totalCost),
    revenue: round2(revenue),
    grossProfit: round2(grossProfit),
    margin: revenue > 0 ? grossProfit / revenue : null,
    breakEvenPrice: feeRate < 1 ? round2(fixedCosts / (1 - feeRate)) : null,
  };
}

export const costFieldLimits: Record<keyof CostInputs, { label: string; percent: boolean }> = {
  purchaseCost: { label: "Product purchase cost", percent: false },
  shipping: { label: "Shipping", percent: false },
  customsDutyPct: { label: "Customs duties", percent: true },
  taxPct: { label: "Taxes", percent: true },
  marketplaceFeePct: { label: "Marketplace fees", percent: true },
  paymentFeePct: { label: "Payment fees", percent: true },
  packaging: { label: "Packaging", percent: false },
  operatingCosts: { label: "Operating costs", percent: false },
  sellingPrice: { label: "Selling price", percent: false },
};

/** Returns an error message for a field value, or null when it is valid. */
export function validateCostField(key: keyof CostInputs, raw: string): string | null {
  if (raw.trim() === "") return null;
  const n = Number(raw);
  if (!Number.isFinite(n)) return "Enter a number";
  if (n < 0) return "Cannot be negative";
  if (costFieldLimits[key].percent && n > 100) return "Cannot exceed 100%";
  return null;
}
