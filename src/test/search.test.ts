import { describe, expect, it } from "vitest";

import { emptyFilters, searchCatalog } from "@/lib/catalog/data";
import { calculateProfit } from "@/lib/intel/cost";
import { parseSearchQuery } from "@/lib/intel/query";

describe("Plain-language search", () => {
  it("understands the product, brand and budget in one sentence", () => {
    const q = parseSearchQuery("Find me black running shoes from Adidas between AED 100 and AED 250.");
    expect(q).toEqual({ text: "black running shoes", brand: "Adidas", min: 100, max: 250, currency: "AED" });
  });

  it("reads an upper limit and a known brand without the word from", () => {
    const q = parseSearchQuery("aurio earbuds under 400", ["Aurio", "Kesto"]);
    expect(q).toMatchObject({ text: "earbuds", brand: "Aurio", min: null, max: 400 });
  });

  it("leaves model numbers alone when no budget is given", () => {
    expect(parseSearchQuery("Aurio Buds 2")).toMatchObject({ min: null, max: null });
  });
});

describe("Brand selection", () => {
  it("never mixes other brands into the matches for a chosen brand", () => {
    const r = searchCatalog({ ...emptyFilters, brand: "Kesto" });
    expect(r.matches.length).toBeGreaterThan(0);
    expect(r.matches.every((m) => m.product.brandId === "Kesto")).toBe(true);
    expect(r.alternatives.every((m) => m.product.brandId !== "Kesto")).toBe(true);
  });

  it("reports a brand that is not in the catalogue and offers other brands as alternatives", () => {
    const r = searchCatalog({ ...emptyFilters, text: "headphones", brand: "Adidas" });
    expect(r.matches).toEqual([]);
    expect(r.brandInCatalogue).toBe(false);
    expect(r.alternatives.length).toBeGreaterThan(0);
  });

  it("keeps results inside the budget", () => {
    const r = searchCatalog({ ...emptyFilters, min: 300, max: 700 });
    expect(r.matches.length).toBeGreaterThan(0);
    expect(r.matches.every((m) => m.listing.price >= 300 && m.listing.price <= 700)).toBe(true);
  });
});

describe("Profit calculator", () => {
  it("reports investment, landed cost, profit, margin, ROI and break-even", () => {
    const r = calculateProfit({ unitPrice: 20, quantity: 100, shipping: 300, packaging: 50, customs: 100, advertising: 200, other: 50, marketplaceFeePct: 10, paymentFeePct: 3, sellingPrice: 45 });
    expect(r.landedCost).toBe(2450);
    expect(r.landedCostPerUnit).toBe(24.5);
    expect(r.totalInvestment).toBe(2700);
    expect(r.unitCost).toBe(27);
    expect(r.revenue).toBe(4500);
    expect(r.fees).toBe(585);
    expect(r.profit).toBe(1215);
    expect(r.margin).toBeCloseTo(0.27, 6);
    expect(r.roi).toBeCloseTo(0.45, 6);
    expect(r.breakEvenUnits).toBe(69);
  });

  it("gives no break-even when fees take the whole selling price", () => {
    expect(calculateProfit({ unitPrice: 5, quantity: 10, shipping: 0, packaging: 0, customs: 0, advertising: 0, other: 0, marketplaceFeePct: 100, paymentFeePct: 0, sellingPrice: 20 }).breakEvenUnits).toBeNull();
  });
});
