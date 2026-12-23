import { describe, expect, it } from "vitest";

import { isPriceAlertMet, isScoreAlertMet } from "@/lib/intel/alerts";
import { validateGtin } from "@/lib/intel/barcode";
import { calculateOrder, emptyOrderInputs } from "@/lib/intel/cost";
import { matchListing } from "@/lib/intel/match";
import { computePilotScore } from "@/lib/intel/pilot";
import { assessDeal, type PricePoint } from "@/lib/intel/price";
import { assessSupplier } from "@/lib/intel/supplier";

const history = (prices: number[]): PricePoint[] =>
  prices.map((price, i) => ({ price, observedAt: `2026-01-${String(i + 1).padStart(2, "0")}T00:00:00Z` }));

describe("Full Cost Calculator", () => {
  it("adds every cost and reports total, cost per unit, profit and margin", () => {
    const r = calculateOrder({
      unitPrice: 19.99,
      quantity: 300,
      shipping: 450.5,
      packaging: 90,
      additional: 60.25,
      otherCosts: [{ label: "Inspection", amount: 100 }],
      sellingPrice: 34.9,
    });
    expect(r.productCost).toBe(5997);
    expect(r.totalCost).toBe(6697.75);
    expect(r.costPerUnit).toBe(22.33);
    expect(r.revenue).toBe(10470);
    expect(r.profit).toBe(3772.25);
    expect(r.margin).toBeCloseTo(0.3603, 4);
  });

  it("uses exact decimal arithmetic", () => {
    expect(calculateOrder({ ...emptyOrderInputs, unitPrice: 0.1, quantity: 3 }).totalCost).toBe(0.3);
  });

  it("gives no cost per unit or margin without quantity or revenue", () => {
    const r = calculateOrder({ ...emptyOrderInputs, quantity: 0, shipping: 10 });
    expect(r.costPerUnit).toBeNull();
    expect(r.margin).toBeNull();
  });
});

describe("Barcode check", () => {
  it("accepts a valid EAN-13 and rejects a mistyped one", () => {
    expect(validateGtin("4006381333931").valid).toBe(true);
    expect(validateGtin("4006381333932").valid).toBe(false);
    expect(validateGtin("12345").valid).toBe(false);
  });
});

describe("Deal detector", () => {
  it("gives no verdict without enough price history", () => {
    expect(assessDeal(history([10, 10, 10]), 8, null).verdict).toBe("insufficient");
  });
  it("flags a real saving and an inflated reference price", () => {
    const h = history([100, 100, 100, 100, 100, 100, 100, 100]);
    expect(assessDeal(h, 85, null).verdict).toBe("genuine");
    expect(assessDeal(h, 99, 140).verdict).toBe("inflated_reference");
  });
});

describe("Pilot Score", () => {
  it("gives no score when demand evidence is missing", () => {
    const r = computePilotScore({
      unitCost: 10, shippingPerUnit: 1, otherCostsPerUnit: 1, targetPrice: 30, competitorMedianPrice: 32,
      competitorCount: 4, demandIndex: null, supplierVerifiedShare: 0.8, marketFit: 70,
    });
    expect(r.score).toBeNull();
  });
});

describe("Product match", () => {
  it("never calls a listing a match when the model number differs", () => {
    const r = matchListing(
      { brand: "Aurex", modelNumber: "AX-B2", gtin: null, title: "Aurex Buds 2 wireless earbuds" },
      { brand: "Aurex", modelNumber: "AX-B1", gtin: null, title: "Aurex Buds 2 wireless earbuds" },
    );
    expect(r.verdict).toBe("different");
  });
});

describe("Alerts", () => {
  it("meets a price alert at or below the target only", () => {
    expect(isPriceAlertMet(99, 100)).toBe(true);
    expect(isPriceAlertMet(100, 100)).toBe(true);
    expect(isPriceAlertMet(101, 100)).toBe(false);
    expect(isPriceAlertMet(null, 100)).toBe(false);
    expect(isScoreAlertMet(null, 60)).toBe(false);
    expect(isScoreAlertMet(72, 60)).toBe(true);
  });
});

describe("Supplier evidence", () => {
  it("reports the verified share and flags unverified claims", () => {
    const r = assessSupplier({
      evidence: [
        { label: "Registration", status: "verified" },
        { label: "Audit", status: "unverified" },
      ],
      yearsActive: 1, onTimeRate: null, responseHours: null, disputeRate: 0.08,
    });
    expect(r.verifiedShare).toBe(0.5);
    expect(r.signals.filter((s) => s.level === "risk").length).toBe(3);
  });
});
