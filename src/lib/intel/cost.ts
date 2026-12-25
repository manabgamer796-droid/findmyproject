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

// Order-level calculator: every amount is converted to whole cents before adding, so
// totals never carry floating-point error. Duties, VAT and import fees are not calculated;
// the user enters any such amount as a cost line of their own.
export interface OrderCostLine {
  label: string;
  amount: number;
}

export interface OrderInputs {
  unitPrice: number;
  quantity: number;
  shipping: number;
  packaging: number;
  additional: number;
  otherCosts: OrderCostLine[];
  /** Selling price per unit. */
  sellingPrice: number;
}

export interface OrderResult {
  productCost: number;
  otherCostsTotal: number;
  totalCost: number;
  /** Null when the quantity is zero. */
  costPerUnit: number | null;
  revenue: number;
  profit: number;
  /** Profit as a share of revenue; null when there is no revenue. */
  margin: number | null;
}

export const emptyOrderInputs: OrderInputs = {
  unitPrice: 0,
  quantity: 1,
  shipping: 0,
  packaging: 0,
  additional: 0,
  otherCosts: [],
  sellingPrice: 0,
};

const toCents = (n: number): number => (Number.isFinite(n) && n > 0 ? Math.round(n * 100) : 0);

export function calculateOrder(input: OrderInputs): OrderResult {
  const quantity = Number.isFinite(input.quantity) ? Math.max(0, Math.floor(input.quantity)) : 0;
  const productCents = toCents(input.unitPrice) * quantity;
  const otherCents = input.otherCosts.reduce((sum, line) => sum + toCents(line.amount), 0);
  const totalCents =
    productCents + toCents(input.shipping) + toCents(input.packaging) + toCents(input.additional) + otherCents;
  const revenueCents = toCents(input.sellingPrice) * quantity;
  const profitCents = revenueCents - totalCents;
  return {
    productCost: productCents / 100,
    otherCostsTotal: otherCents / 100,
    totalCost: totalCents / 100,
    costPerUnit: quantity > 0 ? Math.round(totalCents / quantity) / 100 : null,
    revenue: revenueCents / 100,
    profit: profitCents / 100,
    margin: revenueCents > 0 ? profitCents / revenueCents : null,
  };
}

// Dropshipping profit calculator. Amounts are totals for the whole order except the unit
// price and selling price; fee rates are percentages of revenue. Worked in whole cents.
export type ProfitInputs = {
  unitPrice: number;
  quantity: number;
  shipping: number;
  packaging: number;
  customs: number;
  advertising: number;
  other: number;
  marketplaceFeePct: number;
  paymentFeePct: number;
  sellingPrice: number;
};

export interface ProfitResult {
  /** Goods, shipping, packaging, customs and taxes: the cost of the stock in hand. */
  landedCost: number;
  landedCostPerUnit: number | null;
  /** Landed cost plus advertising and other costs. */
  totalInvestment: number;
  unitCost: number | null;
  revenue: number;
  fees: number;
  profit: number;
  margin: number | null;
  roi: number | null;
  /** Units to sell before the investment is recovered; null when a sale earns nothing after fees. */
  breakEvenUnits: number | null;
}

export const emptyProfitInputs: ProfitInputs = {
  unitPrice: 0,
  quantity: 1,
  shipping: 0,
  packaging: 0,
  customs: 0,
  advertising: 0,
  other: 0,
  marketplaceFeePct: 0,
  paymentFeePct: 0,
  sellingPrice: 0,
};

export function calculateProfit(input: ProfitInputs): ProfitResult {
  const quantity = Number.isFinite(input.quantity) ? Math.max(0, Math.floor(input.quantity)) : 0;
  const pct = (n: number): number => (Number.isFinite(n) && n > 0 ? Math.min(n, 100) / 100 : 0);
  const feeRate = Math.min(1, pct(input.marketplaceFeePct) + pct(input.paymentFeePct));
  const landed = toCents(input.unitPrice) * quantity + toCents(input.shipping) + toCents(input.packaging) + toCents(input.customs);
  const investment = landed + toCents(input.advertising) + toCents(input.other);
  const revenue = toCents(input.sellingPrice) * quantity;
  const fees = Math.round(revenue * feeRate);
  const profit = revenue - investment - fees;
  const netPerUnit = toCents(input.sellingPrice) * (1 - feeRate);
  return {
    landedCost: landed / 100,
    landedCostPerUnit: quantity > 0 ? Math.round(landed / quantity) / 100 : null,
    totalInvestment: investment / 100,
    unitCost: quantity > 0 ? Math.round(investment / quantity) / 100 : null,
    revenue: revenue / 100,
    fees: fees / 100,
    profit: profit / 100,
    margin: revenue > 0 ? profit / revenue : null,
    roi: investment > 0 ? profit / investment : null,
    breakEvenUnits: netPerUnit > 0 ? Math.ceil(investment / netPerUnit - 1e-9) : null,
  };
}
