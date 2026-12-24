// Structured models shared by the app. Every record carries a stable id, and sourced
// values carry a source reference and an ISO timestamp so a real backend can replace the
// demonstration data source without changing the screens.

export type CurrencyCode = "AED" | "USD" | "GBP" | "EUR" | "SAR" | "INR";
export type Region = "North America" | "Europe" | "Middle East" | "Asia Pacific" | "Latin America";
export type Category =
  "Audio" | "Computing" | "Phones" | "Wearables" | "Kitchen" | "Home" | "Outdoor";
export type Availability = "in_stock" | "low_stock" | "out_of_stock" | "unknown";

export interface SourceRef {
  /** Where the value came from. */
  source: string;
  /** True when the value is demonstration data rather than a live feed. */
  demo: boolean;
}

export interface Brand {
  id: string;
  name: string;
}

export interface Retailer {
  id: string;
  name: string;
  region: Region;
  code: string;
  marketCode: string;
  currency: CurrencyCode;
}

export interface Product {
  id: string;
  name: string;
  brandId: string;
  category: Category;
  modelNumber: string;
  gtin: string;
  description: string;
  image: string;
  rating: number | null;
  ratingCount: number | null;
  specs: Record<string, string>;
  features: string[];
  basePrice: number;
}

export interface ProductListing extends SourceRef {
  id: string;
  productId: string;
  retailerId: string;
  title: string;
  brand: string;
  modelNumber: string;
  sku: string;
  gtin: string | null;
  price: number;
  listPrice: number | null;
  currency: CurrencyCode;
  shipping: number | null;
  availability: Availability;
  updatedAt: string;
}

export interface PriceObservation {
  productId: string;
  retailerId: string;
  price: number;
  currency: CurrencyCode;
  observedAt: string;
}

export interface ReviewTheme {
  label: string;
  /** Share of sampled reviews that mention the theme, 0 to 1. */
  share: number;
}

export interface ReviewSummary extends SourceRef {
  productId: string;
  sampleSize: number;
  totalReviews: number;
  sources: string[];
  sentiment: { positive: number; neutral: number; negative: number };
  positives: ReviewTheme[];
  negatives: ReviewTheme[];
  summary: string;
  updatedAt: string;
}

export type EvidenceStatus = "verified" | "unverified" | "unavailable";

export interface SupplierEvidence {
  label: string;
  status: EvidenceStatus;
  source: string;
  updatedAt: string;
}

export interface Supplier extends SourceRef {
  id: string;
  name: string;
  country: string;
  region: Region;
  categories: Category[];
  yearsActive: number | null;
  employees: string | null;
  evidence: SupplierEvidence[];
  onTimeRate: number | null;
  responseHours: number | null;
  disputeRate: number | null;
  minimumOrder: number | null;
  updatedAt: string;
}

export interface Market {
  code: string;
  name: string;
  region: Region;
  currency: CurrencyCode;
}

export interface Opportunity extends SourceRef {
  id: string;
  title: string;
  summary: string;
  category: Category;
  region: Region;
  marketCode: string;
  productId: string | null;
  supplierId: string | null;
  unitCost: number | null;
  shippingPerUnit: number | null;
  otherCostsPerUnit: number | null;
  targetPrice: number | null;
  competitorMedianPrice: number | null;
  competitorCount: number | null;
  demandIndex: number | null;
  marketFit: number | null;
  updatedAt: string;
}

export interface TrendPoint {
  /** ISO month, such as 2026-11. */
  month: string;
  value: number;
}

export type ProviderGroup = "UAE marketplaces" | "International marketplaces" | "Wholesale and dropshipping" | "Data services";
export type ProviderStatus = "connected" | "not_connected";

export interface Provider {
  id: string;
  name: string;
  group: ProviderGroup;
  status: ProviderStatus;
  /** What the provider is used for once connected. */
  capability: string;
  /** What is needed before it can be connected. */
  requirement: string;
}
