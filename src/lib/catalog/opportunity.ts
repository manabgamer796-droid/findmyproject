// Scores a sourcing opportunity from its own evidence and its supplier's checks.
import { getSupplier } from "@/lib/catalog/data";
import type { Opportunity } from "@/lib/catalog/types";
import { computePilotScore, type PilotScore } from "@/lib/intel/pilot";
import { assessSupplier } from "@/lib/intel/supplier";

export function scoreOpportunity(o: Opportunity): PilotScore {
  const supplier = o.supplierId ? getSupplier(o.supplierId) : undefined;
  return computePilotScore({
    unitCost: o.unitCost,
    shippingPerUnit: o.shippingPerUnit,
    otherCostsPerUnit: o.otherCostsPerUnit,
    targetPrice: o.targetPrice,
    competitorMedianPrice: o.competitorMedianPrice,
    competitorCount: o.competitorCount,
    demandIndex: o.demandIndex,
    supplierVerifiedShare: supplier ? assessSupplier(supplier).verifiedShare : null,
    marketFit: o.marketFit,
  });
}

/** Known per-unit costs added together; null when the unit cost itself is missing. */
export function knownUnitCost(o: Opportunity): number | null {
  if (o.unitCost === null) return null;
  return o.unitCost + (o.shippingPerUnit ?? 0) + (o.otherCostsPerUnit ?? 0);
}
