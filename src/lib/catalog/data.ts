// Demonstration data source. Everything here is sample data, generated deterministically so the
// server and the browser render the same values. Screens read it only through the exported
// functions, so a live marketplace feed can replace this file without changing them.
import aurB2 from "@/assets/products/aur-b2.webp.asset.json";
import aurH1 from "@/assets/products/aur-h1.webp.asset.json";
import breB1 from "@/assets/products/bre-b1.webp.asset.json";
import domP2 from "@/assets/products/dom-p2.webp.asset.json";
import domV7 from "@/assets/products/dom-v7.webp.asset.json";
import kesA5 from "@/assets/products/kes-a5.webp.asset.json";
import kesE1 from "@/assets/products/kes-e1.webp.asset.json";
import keyK75 from "@/assets/products/key-k75.webp.asset.json";
import lumP9 from "@/assets/products/lum-p9.webp.asset.json";
import lumW3 from "@/assets/products/lum-w3.webp.asset.json";
import norB30 from "@/assets/products/nor-b30.webp.asset.json";
import norF2 from "@/assets/products/nor-f2.webp.asset.json";
import norT2 from "@/assets/products/nor-t2.webp.asset.json";
import tarS1 from "@/assets/products/tar-s1.webp.asset.json";
import volL14 from "@/assets/products/vol-l14.webp.asset.json";
import volM27 from "@/assets/products/vol-m27.webp.asset.json";
import { gtinCheckDigit } from "@/lib/intel/barcode";
import type { PricePoint } from "@/lib/intel/price";

import type {
  Availability,
  Category,
  Opportunity,
  Product,
  ProductListing,
  Provider,
  Retailer,
  ReviewSummary,
  Supplier,
} from "./types";

/** The moment the demonstration data is dated to. */
export const DEMO_AS_OF = "2026-12-20T00:00:00Z";
export const DEMO_SOURCE = "Demonstration data";
export const BASE_CURRENCY = "AED" as const;

function rng(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const CATEGORIES: Category[] = ["Audio", "Computing", "Phones", "Wearables", "Kitchen", "Home", "Outdoor"];

const RETAILERS: Retailer[] = [
  { id: "gulf-mart", name: "Gulf Mart (demo)", region: "Middle East", code: "GM", marketCode: "AE", currency: "AED" },
  { id: "oasis", name: "Oasis Electronics (demo)", region: "Middle East", code: "OE", marketCode: "AE", currency: "AED" },
  { id: "marina", name: "Marina Store (demo)", region: "Middle East", code: "MS", marketCode: "AE", currency: "AED" },
  { id: "desert-deals", name: "Desert Deals (demo)", region: "Middle East", code: "DD", marketCode: "AE", currency: "AED" },
  { id: "souk-central", name: "Souk Central (demo)", region: "Middle East", code: "SC", marketCode: "AE", currency: "AED" },
];

type Def = [string, string, string, Category, string, number, string, Record<string, string>, string[], string];

const DEFS: Def[] = [
  ["aur-b2", "Aurio Buds 2 Wireless Earbuds", "Aurio", "Audio", "AUR-B2", 349, "True wireless earbuds with a charging case and noise cancelling.", { Type: "In-ear", Battery: "Up to 6 h, 24 h with case", Connection: "Bluetooth 5.3", Colour: "White" }, ["Active noise cancelling", "Wireless charging case", "Water resistant"], aurB2.url],
  ["aur-h1", "Aurio H1 Over-Ear Headphones", "Aurio", "Audio", "AUR-H1", 899, "Over-ear wireless headphones with noise cancelling.", { Type: "Over-ear", Battery: "Up to 30 h", Connection: "Bluetooth 5.3", Colour: "Navy" }, ["Active noise cancelling", "Foldable", "Multipoint pairing"], aurH1.url],
  ["bre-b1", "Brezza B1 Countertop Blender", "Brezza", "Kitchen", "BRE-B1", 299, "Countertop blender with a glass jug and variable speed dial.", { Power: "1000 W", Capacity: "1.5 L", Jug: "Glass", Colour: "Steel" }, ["Variable speed", "Pulse mode", "Dishwasher-safe jug"], breB1.url],
  ["dom-p2", "Domo P2 Air Purifier", "Domo", "Home", "DOM-P2", 649, "Tower air purifier for medium rooms.", { Coverage: "Up to 40 m²", Filter: "HEPA", Noise: "From 24 dB", Colour: "White" }, ["Auto mode", "Filter life indicator", "Sleep mode"], domP2.url],
  ["dom-v7", "Domo V7 Robot Vacuum", "Domo", "Home", "DOM-V7", 1499, "Robot vacuum with laser navigation and room mapping.", { Suction: "5000 Pa", Runtime: "Up to 180 min", Navigation: "Laser", Colour: "White" }, ["Room mapping", "App control", "Auto recharge"], domV7.url],
  ["kes-a5", "Kesto A5 Air Fryer", "Kesto", "Kitchen", "KES-A5", 399, "Air fryer with a dial control and non-stick basket.", { Capacity: "5 L", Power: "1700 W", Control: "Dial", Colour: "Black" }, ["Non-stick basket", "Auto shut-off", "Adjustable temperature"], kesA5.url],
  ["kes-e1", "Kesto E1 Espresso Machine", "Kesto", "Kitchen", "KES-E1", 1299, "Semi-automatic espresso machine with a steam wand.", { Pressure: "15 bar", Tank: "1.8 L", Body: "Stainless steel", Portafilter: "58 mm" }, ["Steam wand", "Pressure gauge", "Cup warmer"], kesE1.url],
  ["key-k75", "Keyra K75 Mechanical Keyboard", "Keyra", "Computing", "KEY-K75", 329, "Compact 75% mechanical keyboard with hot-swappable switches.", { Layout: "75%", Switches: "Hot-swappable", Connection: "USB-C, Bluetooth", Colour: "Grey and white" }, ["Hot-swappable", "Aluminium frame", "Wireless"], keyK75.url],
  ["lum-p9", "Lumen P9 Smartphone 256 GB", "Lumen", "Phones", "LUM-P9-256", 2599, "Smartphone with a triple camera and 256 GB storage.", { Storage: "256 GB", Display: "6.6 in", Camera: "Triple rear", Colour: "Navy" }, ["Triple camera", "Fast charging", "5G"], lumP9.url],
  ["lum-w3", "Lumen W3 Smartwatch", "Lumen", "Wearables", "LUM-W3", 799, "Round smartwatch with activity rings and heart-rate tracking.", { Display: "1.4 in round", Battery: "Up to 5 days", Water: "5 ATM", Colour: "Black" }, ["Heart-rate tracking", "GPS", "Sleep tracking"], lumW3.url],
  ["nor-b30", "Nordik B30 Hiking Backpack 30 L", "Nordik", "Outdoor", "NOR-B30", 289, "30 litre hiking backpack with a padded hip belt.", { Capacity: "30 L", Weight: "1.1 kg", Material: "Ripstop nylon", Colour: "Blue" }, ["Padded hip belt", "Rain cover", "Hydration sleeve"], norB30.url],
  ["nor-f2", "Nordik F2 Fitness Band", "Nordik", "Wearables", "NOR-F2", 149, "Slim fitness band with step and sleep tracking.", { Display: "1.1 in", Battery: "Up to 14 days", Water: "5 ATM", Colour: "Teal" }, ["Step tracking", "Sleep tracking", "Heart-rate tracking"], norF2.url],
  ["nor-t2", "Nordik T2 Two-Person Tent", "Nordik", "Outdoor", "NOR-T2", 459, "Two-person dome tent with a rain fly.", { Sleeps: "2", Weight: "2.4 kg", Seasons: "3", Colour: "Green" }, ["Rain fly", "Quick pitch", "Mesh inner"], norT2.url],
  ["tar-s1", "Tarn S1 Portable Speaker", "Tarn", "Audio", "TAR-S1", 249, "Portable Bluetooth speaker with a carry strap.", { Battery: "Up to 12 h", Connection: "Bluetooth 5.3", Water: "IP67", Colour: "Charcoal" }, ["Water resistant", "Carry strap", "Stereo pairing"], tarS1.url],
  ["vol-l14", "Volta L14 Laptop 14 in", "Volta", "Computing", "VOL-L14", 3799, "14 inch laptop with an aluminium body.", { Display: "14 in", Memory: "16 GB", Storage: "512 GB SSD", Colour: "Silver" }, ["Backlit keyboard", "Fingerprint reader", "USB-C charging"], volL14.url],
  ["vol-m27", "Volta M27 Monitor 27 in", "Volta", "Computing", "VOL-M27", 1099, "27 inch monitor with thin bezels.", { Size: "27 in", Resolution: "2560 × 1440", Refresh: "75 Hz", Panel: "IPS" }, ["Height-adjustable stand", "USB-C input", "Thin bezels"], volM27.url],
];

const PRODUCTS: Product[] = DEFS.map(([id, name, brand, category, modelNumber, basePrice, description, specs, features, image], i) => {
  const r = rng(`p${id}`);
  const body = `629${String(1000 + i * 37).padStart(4, "0")}${String(10000 + i * 911).slice(0, 5)}`;
  return {
    id,
    name,
    brandId: brand,
    category,
    modelNumber,
    gtin: `${body}${gtinCheckDigit(body)}`,
    description,
    image,
    rating: Math.round((3.8 + r() * 1.1) * 10) / 10,
    ratingCount: Math.round(40 + r() * 900),
    specs,
    features,
    basePrice,
  };
});

const AVAIL: Availability[] = ["in_stock", "in_stock", "in_stock", "low_stock", "out_of_stock"];

function buildListings(p: Product): ProductListing[] {
  const r = rng(`l${p.id}`);
  let picked = RETAILERS.filter(() => r() > 0.2);
  if (picked.length < 3) picked = RETAILERS.slice(0, 3);
  return picked.map((ret) => {
    const price = Math.round(p.basePrice * (0.92 + r() * 0.14));
    const hasList = r() < 0.4;
    const ship = r();
    return {
      id: `${p.id}:${ret.id}`,
      productId: p.id,
      retailerId: ret.id,
      title: `${p.name}${r() < 0.5 ? ` (${p.modelNumber})` : ""}`,
      brand: p.brandId,
      modelNumber: p.modelNumber,
      sku: `${ret.code}-${p.modelNumber}`,
      gtin: r() < 0.75 ? p.gtin : null,
      price,
      listPrice: hasList ? Math.round(price * (1.08 + r() * 0.25)) : null,
      currency: "AED",
      shipping: ship < 0.45 ? 0 : ship < 0.8 ? 12 : ship < 0.92 ? 20 : null,
      availability: AVAIL[Math.floor(r() * AVAIL.length)] ?? "unknown",
      updatedAt: DEMO_AS_OF,
      source: DEMO_SOURCE,
      demo: true,
    };
  });
}

const LISTINGS = new Map(PRODUCTS.map((p) => [p.id, buildListings(p)]));

export const totalCost = (l: ProductListing): number => l.price + (l.shipping ?? 0);

export function listProducts(): Product[] {
  return PRODUCTS;
}
export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
export function getProductByGtin(gtin: string): Product | undefined {
  return PRODUCTS.find((p) => p.gtin === gtin);
}
export function listRetailers(): Retailer[] {
  return RETAILERS;
}
export function getRetailer(id: string): Retailer | undefined {
  return RETAILERS.find((r) => r.id === id);
}
/** Offers for a product, cheapest total cost first, unavailable offers last. */
export function listingsFor(productId: string): ProductListing[] {
  const rank = (l: ProductListing) => (l.availability === "out_of_stock" ? 1 : 0);
  return [...(LISTINGS.get(productId) ?? [])].sort((a, b) => rank(a) - rank(b) || totalCost(a) - totalCost(b));
}
/** The cheapest offer that can be bought now, or the cheapest of all when none is in stock. */
export function bestListing(productId: string): ProductListing | undefined {
  return listingsFor(productId)[0];
}

const DAY = 86_400_000;
/** Weekly observations of the lowest price, oldest first, ending at the current best price. */
export function priceHistory(productId: string): PricePoint[] {
  const p = getProduct(productId);
  const best = bestListing(productId);
  if (!p || !best) return [];
  const r = rng(`h${productId}`);
  const phase = r() * 6;
  const end = Date.parse(DEMO_AS_OF);
  const n = 26;
  return Array.from({ length: n }, (_, i) => ({
    observedAt: new Date(end - (n - 1 - i) * 7 * DAY).toISOString(),
    price: i === n - 1 ? best.price : Math.round(p.basePrice * (1 + 0.05 * Math.sin(i / 3.5 + phase) + (r() - 0.5) * 0.05)),
  }));
}

const THEMES: Record<Category, { pos: string[]; neg: string[] }> = {
  Audio: { pos: ["Sound quality", "Battery life", "Comfort"], neg: ["Connection drops", "Call microphone"] },
  Computing: { pos: ["Build quality", "Performance", "Display"], neg: ["Fan noise", "Software setup"] },
  Phones: { pos: ["Camera", "Display", "Charging speed"], neg: ["Battery under heavy use", "Weight"] },
  Wearables: { pos: ["Battery life", "Comfort", "Tracking accuracy"], neg: ["Companion app", "Strap durability"] },
  Kitchen: { pos: ["Ease of use", "Cleaning", "Results"], neg: ["Noise", "Counter space"] },
  Home: { pos: ["Quiet operation", "Ease of setup", "Effectiveness"], neg: ["Filter cost", "App reliability"] },
  Outdoor: { pos: ["Durability", "Weight", "Value"], neg: ["Zip quality", "Instructions"] },
};

export function reviewSummary(productId: string): ReviewSummary | undefined {
  const p = getProduct(productId);
  if (!p) return undefined;
  const r = rng(`r${productId}`);
  const positive = 0.6 + r() * 0.25;
  const negative = 0.05 + r() * 0.12;
  const t = THEMES[p.category];
  return {
    productId,
    sampleSize: Math.min(p.ratingCount ?? 0, 200),
    totalReviews: p.ratingCount ?? 0,
    sources: RETAILERS.slice(0, 3).map((x) => x.name),
    sentiment: { positive, neutral: 1 - positive - negative, negative },
    positives: t.pos.map((label) => ({ label, share: 0.2 + r() * 0.4 })),
    negatives: t.neg.map((label) => ({ label, share: 0.05 + r() * 0.2 })),
    summary: `Sampled reviewers most often praise ${t.pos[0]?.toLowerCase()} and ${t.pos[1]?.toLowerCase()}; the most common complaint is ${t.neg[0]?.toLowerCase()}.`,
    updatedAt: DEMO_AS_OF,
    source: DEMO_SOURCE,
    demo: true,
  };
}

/** Other products in the same category: alternatives, never the same product. */
export function alternativesFor(productId: string): Product[] {
  const p = getProduct(productId);
  if (!p) return [];
  return PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id);
}

export function searchProducts(query: string, category?: string): Product[] {
  const words = query.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1);
  const digits = query.replace(/\D/g, "");
  return PRODUCTS.map((p) => {
    if (category && p.category !== category) return { p, score: -1 };
    if (digits.length >= 8 && p.gtin === digits) return { p, score: 100 };
    const hay = `${p.name} ${p.brandId} ${p.modelNumber} ${p.category} ${p.description} ${p.features.join(" ")}`.toLowerCase();
    const score = words.length === 0 ? 1 : words.filter((w) => hay.includes(w)).length;
    return { p, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
}

const ev = (label: string, status: "verified" | "unverified" | "unavailable") => ({ label, status, source: DEMO_SOURCE, updatedAt: DEMO_AS_OF });

const SUPPLIERS: Supplier[] = [
  { id: "sup-1", name: "Shenzhen Brightwave Trading (demo)", country: "China", region: "Asia Pacific", categories: ["Audio", "Wearables", "Phones"], yearsActive: 9, employees: "51–200", evidence: [ev("Business licence", "verified"), ev("Factory audit", "verified"), ev("Export records", "verified"), ev("Product certificates", "unverified")], onTimeRate: 0.94, responseHours: 6, disputeRate: 0.01, minimumOrder: 100, updatedAt: DEMO_AS_OF, source: DEMO_SOURCE, demo: true },
  { id: "sup-2", name: "Ningbo Homecraft Appliances (demo)", country: "China", region: "Asia Pacific", categories: ["Kitchen", "Home"], yearsActive: 14, employees: "201–500", evidence: [ev("Business licence", "verified"), ev("Factory audit", "verified"), ev("Export records", "unverified"), ev("Product certificates", "verified")], onTimeRate: 0.9, responseHours: 12, disputeRate: 0.02, minimumOrder: 200, updatedAt: DEMO_AS_OF, source: DEMO_SOURCE, demo: true },
  { id: "sup-3", name: "Guangzhou Keyline Tech (demo)", country: "China", region: "Asia Pacific", categories: ["Computing"], yearsActive: 3, employees: "11–50", evidence: [ev("Business licence", "verified"), ev("Factory audit", "unavailable"), ev("Export records", "unverified"), ev("Product certificates", "unverified")], onTimeRate: 0.81, responseHours: 30, disputeRate: 0.06, minimumOrder: 50, updatedAt: DEMO_AS_OF, source: DEMO_SOURCE, demo: true },
  { id: "sup-4", name: "Trailhead Outdoor Supply (demo)", country: "Vietnam", region: "Asia Pacific", categories: ["Outdoor"], yearsActive: 7, employees: "51–200", evidence: [ev("Business licence", "verified"), ev("Factory audit", "verified"), ev("Export records", "verified"), ev("Product certificates", "verified")], onTimeRate: 0.96, responseHours: 9, disputeRate: 0.01, minimumOrder: 150, updatedAt: DEMO_AS_OF, source: DEMO_SOURCE, demo: true },
  { id: "sup-5", name: "Gulf Direct Wholesale (demo)", country: "United Arab Emirates", region: "Middle East", categories: ["Audio", "Kitchen", "Home", "Computing"], yearsActive: null, employees: null, evidence: [ev("Business licence", "unverified"), ev("Factory audit", "unavailable"), ev("Export records", "unavailable")], onTimeRate: null, responseHours: null, disputeRate: null, minimumOrder: 20, updatedAt: DEMO_AS_OF, source: DEMO_SOURCE, demo: true },
];

export function listSuppliers(): Supplier[] {
  return SUPPLIERS;
}
export function getSupplier(id: string): Supplier | undefined {
  return SUPPLIERS.find((s) => s.id === id);
}
export function suppliersFor(category: Category): Supplier[] {
  return SUPPLIERS.filter((s) => s.categories.includes(category));
}

const median = (v: number[]): number | null => {
  if (v.length === 0) return null;
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? (s[m] ?? null) : ((s[m - 1] ?? 0) + (s[m] ?? 0)) / 2;
};

/** One sourcing opportunity per catalogue product. Some evidence is deliberately missing. */
export function listOpportunities(): Opportunity[] {
  return PRODUCTS.map((p, i) => {
    const r = rng(`o${p.id}`);
    const supplier = suppliersFor(p.category)[0];
    const gap = i % 6 === 5;
    const unitCost = Math.round(p.basePrice * (0.38 + r() * 0.22));
    return {
      id: `opp-${p.id}`,
      title: p.name,
      summary: `${p.category} product sourced for resale in the United Arab Emirates.`,
      category: p.category,
      region: "Middle East",
      marketCode: "AE",
      productId: p.id,
      supplierId: supplier?.id ?? null,
      unitCost,
      shippingPerUnit: gap ? null : Math.round(p.basePrice * (0.03 + r() * 0.05)),
      otherCostsPerUnit: Math.round(p.basePrice * 0.04),
      targetPrice: p.basePrice,
      competitorMedianPrice: median((LISTINGS.get(p.id) ?? []).map((l) => l.price)),
      competitorCount: Math.round(4 + r() * 40),
      demandIndex: gap ? null : Math.round(30 + r() * 62),
      marketFit: Math.round(45 + r() * 50),
      updatedAt: DEMO_AS_OF,
      source: DEMO_SOURCE,
      demo: true,
    };
  });
}

const need = "Needs an authorised API or product feed from this marketplace, and its credentials, before it can be searched.";
const mk = (group: Provider["group"], names: string[], capability: string): Provider[] =>
  names.map((name) => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, group, status: "not_connected", capability, requirement: need }));

const PROVIDERS: Provider[] = [
  { id: "open-food-facts", name: "Open Food Facts", group: "Data services", status: "connected", capability: "Barcode lookup for food and grocery products", requirement: "Public database; no credentials needed." },
  { id: "exchange-rates", name: "ExchangeRate-API (open.er-api.com)", group: "Data services", status: "connected", capability: "Daily currency exchange rates", requirement: "Public endpoint; no credentials needed." },
  ...mk("UAE marketplaces", ["Amazon.ae", "Noon", "SHEIN", "Temu", "Carrefour UAE", "Sharaf DG", "Jumbo", "Lulu", "ACE UAE", "Namshi", "Centrepoint", "6thStreet", "Brands For Less", "FirstCry UAE", "Virgin Megastore UAE", "DubaiStore", "Mumzworld", "Danube Home", "Ounass", "Microless"], "Product search, prices and availability"),
  ...mk("International marketplaces", ["Amazon US", "Amazon UK", "Amazon Saudi Arabia", "eBay", "Walmart", "Etsy"], "Product search, prices and availability"),
  ...mk("Wholesale and dropshipping", ["Alibaba", "AliExpress", "CJdropshipping", "DHgate", "Banggood"], "Supplier offers and wholesale prices"),
];

export function listProviders(): Provider[] {
  return PROVIDERS;
}

export function listBrands(): string[] {
  return [...new Set(PRODUCTS.map((p) => p.brandId))].sort();
}

export interface CatalogFilters {
  text: string;
  brand: string | null;
  /** Budget limits in AED. */
  min: number | null;
  max: number | null;
  category: string | null;
  retailerId: string | null;
  inStock: boolean;
  freeDelivery: boolean;
  minRating: number | null;
}

export const emptyFilters: CatalogFilters = { text: "", brand: null, min: null, max: null, category: null, retailerId: null, inStock: false, freeDelivery: false, minRating: null };

export interface CatalogHit {
  product: Product;
  /** The offer the result shows: the chosen store's, or the best one. */
  listing: ProductListing;
  /** Share of the search words the product matches, 0 to 1. */
  relevance: number;
}

export interface CatalogResults {
  matches: CatalogHit[];
  /** With a brand chosen: the same search from other brands. Otherwise: nearby products in the same categories. */
  alternatives: CatalogHit[];
  /** False when the chosen brand appears nowhere in the available catalogue. */
  brandInCatalogue: boolean;
}

/** A chosen brand is never ignored: other brands only ever appear under alternatives. */
export function searchCatalog(f: CatalogFilters): CatalogResults {
  const words = f.text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1);
  const digits = f.text.replace(/\D/g, "");
  const brand = f.brand?.trim().toLowerCase() || null;
  const pool: (CatalogHit & { textOk: boolean; brandOk: boolean })[] = [];
  for (const p of PRODUCTS) {
    const listing = f.retailerId ? listingsFor(p.id).find((l) => l.retailerId === f.retailerId) : bestListing(p.id);
    if (!listing) continue;
    if (f.category && p.category !== f.category) continue;
    if (f.min !== null && listing.price < f.min) continue;
    if (f.max !== null && listing.price > f.max) continue;
    if (f.inStock && listing.availability !== "in_stock" && listing.availability !== "low_stock") continue;
    if (f.freeDelivery && listing.shipping !== 0) continue;
    if (f.minRating !== null && (p.rating === null || p.rating < f.minRating)) continue;
    const hay = `${p.name} ${p.brandId} ${p.modelNumber} ${p.category} ${p.description} ${p.features.join(" ")} ${Object.values(p.specs).join(" ")}`.toLowerCase();
    const found = words.filter((w) => hay.includes(w)).length;
    const relevance = digits.length >= 8 && p.gtin === digits ? 1 : words.length === 0 ? 1 : found / words.length;
    pool.push({ product: p, listing, relevance, textOk: relevance >= 0.5, brandOk: brand === null || p.brandId.toLowerCase() === brand });
  }
  const strip = ({ product, listing, relevance }: CatalogHit): CatalogHit => ({ product, listing, relevance });
  const byRelevance = (a: CatalogHit, b: CatalogHit) => b.relevance - a.relevance;
  const matches = pool.filter((h) => h.textOk && h.brandOk).sort(byRelevance).map(strip);
  let alternatives: CatalogHit[] = [];
  if (brand !== null) alternatives = pool.filter((h) => h.textOk && !h.brandOk).sort(byRelevance).map(strip);
  else if (words.length > 0 && matches.length > 0) {
    const cats = new Set(matches.map((m) => m.product.category));
    alternatives = pool.filter((h) => !h.textOk && cats.has(h.product.category)).slice(0, 5).map(strip);
  }
  return { matches, alternatives, brandInCatalogue: brand === null || PRODUCTS.some((p) => p.brandId.toLowerCase() === brand) };
}
