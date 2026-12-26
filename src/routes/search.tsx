import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";

import { DemoBadge, PageHeader } from "@/components/app/bits";
import { ProductCard } from "@/components/app/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useCurrency } from "@/hooks/use-currency";
import { CATEGORIES, listBrands, listRetailers, searchCatalog, type CatalogHit } from "@/lib/catalog/data";
import { parseSearchQuery } from "@/lib/intel/query";
import { seo } from "@/lib/seo";

interface SearchState {
  q?: string;
  brand?: string;
  category?: string;
  store?: string;
  /** Budget limits in the currency being shown. */
  min?: number;
  max?: number;
  stock?: boolean;
  free?: boolean;
  rating?: number;
  sort?: string;
}

function readSearch(s: Record<string, unknown>): SearchState {
  const out: SearchState = {};
  const str = (k: string): string | null => {
    const v = s[k];
    if (typeof v === "number") return String(v);
    return typeof v === "string" && v.trim() ? v.trim() : null;
  };
  const num = (k: string): number | null => {
    const v = s[k];
    if (v === undefined || v === null || v === "") return null;
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? n : null;
  };
  const q = str("q");
  if (q) out.q = q;
  const brand = str("brand");
  if (brand) out.brand = brand;
  const category = str("category");
  if (category) out.category = category;
  const store = str("store");
  if (store) out.store = store;
  const min = num("min");
  if (min !== null) out.min = min;
  const max = num("max");
  if (max !== null) out.max = max;
  if (s["stock"] === true) out.stock = true;
  if (s["free"] === true) out.free = true;
  const rating = num("rating");
  if (rating !== null && rating > 0) out.rating = rating;
  const sort = str("sort");
  if (sort) out.sort = sort;
  return out;
}

export const Route = createFileRoute("/search")({
  validateSearch: readSearch,
  head: () => seo("Discover products", "Search products in plain words and filter by brand, budget, store and rating."),
  component: SearchPage,
});

const ANY = "any";
const round2 = (n: number): number => Math.round(n * 100) / 100;

function SearchPage() {
  const s = Route.useSearch();
  const navigate = Route.useNavigate();
  const { rate, shown } = useCurrency();
  const brands = useMemo(() => listBrands(), []);
  const parsed = useMemo(() => parseSearchQuery(s.q ?? "", brands), [s.q, brands]);

  // Amounts typed in the search are read in the currency being shown, unless AED is named.
  const typed = (n: number | null): number | null => (n === null ? null : parsed.currency === "AED" ? round2(n * rate) : n);
  const brand = s.brand ?? parsed.brand;
  const min = s.min ?? typed(parsed.min);
  const max = s.max ?? typed(parsed.max);

  const results = useMemo(
    () =>
      searchCatalog({
        text: parsed.text,
        brand,
        min: min === null ? null : min / rate,
        max: max === null ? null : max / rate,
        category: s.category ?? null,
        retailerId: s.store ?? null,
        inStock: s.stock === true,
        freeDelivery: s.free === true,
        minRating: s.rating ?? null,
      }),
    [parsed.text, brand, min, max, rate, s.category, s.store, s.stock, s.free, s.rating],
  );

  const sorted = useMemo(() => {
    const list = [...results.matches];
    if (s.sort === "price-asc") list.sort((a, b) => a.listing.price - b.listing.price);
    else if (s.sort === "price-desc") list.sort((a, b) => b.listing.price - a.listing.price);
    else if (s.sort === "rating") list.sort((a, b) => (b.product.rating ?? 0) - (a.product.rating ?? 0));
    return list;
  }, [results.matches, s.sort]);

  // Every change rewrites the search as explicit filters, so a brand or budget typed in the
  // search box can be changed or cleared with the controls.
  const update = (patch: Record<string, string | number | boolean | null>) => {
    void navigate({
      to: ".",
      search: (prev) => readSearch({ ...prev, q: parsed.text, brand, min, max, ...patch }),
      replace: true,
    });
  };

  const brandOptions = brand && !brands.some((b) => b.toLowerCase() === brand.toLowerCase()) ? [brand, ...brands] : brands;
  const brandValue = brand ? (brandOptions.find((b) => b.toLowerCase() === brand.toLowerCase()) ?? brand) : ANY;
  const hasFilters = Boolean(s.q || brand || s.category || s.store || min !== null || max !== null || s.stock || s.free || s.rating);

  return (
    <div>
      <PageHeader title="Discover products" intro="Search in plain words. A brand you choose is never swapped for another one: other brands only appear separately, clearly marked.">
        <DemoBadge />
      </PageHeader>

      {(parsed.text || parsed.brand || parsed.min !== null || parsed.max !== null) && s.q && (
        <p className="mb-4 flex flex-wrap items-center gap-2 text-sm" aria-live="polite">
          <span className="text-muted-foreground">Understood as:</span>
          {parsed.text && <Chip>Product: {parsed.text}</Chip>}
          {brand && <Chip>Brand: {brand}</Chip>}
          {min !== null && <Chip>From {shown} {min}</Chip>}
          {max !== null && <Chip>Up to {shown} {max}</Chip>}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="h-fit space-y-4 rounded-xl border bg-card p-4 shadow-(--shadow-card)">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Filters</h2>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={() => void navigate({ to: ".", search: {}, replace: true })}>
                Clear all
              </Button>
            )}
          </div>
          <Field label="Brand">
            <Select value={brandValue} onValueChange={(v) => update({ brand: v === ANY ? null : v })}>
              <SelectTrigger aria-label="Brand" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY}>All brands</SelectItem>
                {brandOptions.map((b) => (
                  <SelectItem key={b} value={b}>
                    {b}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Category">
            <Select value={s.category ?? ANY} onValueChange={(v) => update({ category: v === ANY ? null : v })}>
              <SelectTrigger aria-label="Category" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY}>All categories</SelectItem>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Store">
            <Select value={s.store ?? ANY} onValueChange={(v) => update({ store: v === ANY ? null : v })}>
              <SelectTrigger aria-label="Store" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY}>All stores</SelectItem>
                {listRetailers().map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label={`Budget (${shown})`}>
            <div className="grid grid-cols-2 gap-2">
              <Input key={`min-${min ?? ""}`} type="number" min={0} inputMode="decimal" aria-label="Lowest price" placeholder="Min" defaultValue={min ?? ""} onBlur={(e) => update({ min: e.target.value === "" ? null : Number(e.target.value) })} />
              <Input key={`max-${max ?? ""}`} type="number" min={0} inputMode="decimal" aria-label="Highest price" placeholder="Max" defaultValue={max ?? ""} onBlur={(e) => update({ max: e.target.value === "" ? null : Number(e.target.value) })} />
            </div>
          </Field>
          <Field label="Rating">
            <Select value={s.rating ? String(s.rating) : ANY} onValueChange={(v) => update({ rating: v === ANY ? null : Number(v) })}>
              <SelectTrigger aria-label="Rating" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY}>Any rating</SelectItem>
                <SelectItem value="4.5">4.5 and above</SelectItem>
                <SelectItem value="4">4 and above</SelectItem>
                <SelectItem value="3">3 and above</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <label className="flex items-center justify-between gap-3 text-sm font-medium">
            In stock only
            <Switch checked={s.stock === true} onCheckedChange={(v) => update({ stock: v ? true : null })} />
          </label>
          <label className="flex items-center justify-between gap-3 text-sm font-medium">
            Free delivery
            <Switch checked={s.free === true} onCheckedChange={(v) => update({ free: v ? true : null })} />
          </label>
        </aside>

        <div className="min-w-0 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {sorted.length} {sorted.length === 1 ? "product" : "products"} found
            </p>
            <Select value={s.sort ?? "relevance"} onValueChange={(v) => update({ sort: v === "relevance" ? null : v })}>
              <SelectTrigger aria-label="Sort by" className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="relevance">Best match</SelectItem>
                <SelectItem value="price-asc">Price: low to high</SelectItem>
                <SelectItem value="price-desc">Price: high to low</SelectItem>
                <SelectItem value="rating">Highest rated</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {sorted.length > 0 ? (
            <Grid hits={sorted} />
          ) : (
            <div className="rounded-xl border border-dashed bg-card p-8 text-center">
              <p className="font-display text-lg font-semibold">
                {brand && !results.brandInCatalogue ? `No ${brand} products are in the available catalogue` : brand ? `No ${brand} products match these filters` : "No products match these filters"}
              </p>
              <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
                {brand ? "Your brand has not been swapped for another one. Other brands that fit the rest of your search are listed below, if there are any." : "Try fewer words, a wider budget or another category."}
              </p>
            </div>
          )}

          {results.alternatives.length > 0 && (
            <section aria-labelledby="alt-heading">
              <h2 id="alt-heading" className="font-display text-lg font-semibold">
                {brand ? "Similar products from other brands" : "You may also like"}
              </h2>
              {brand && <p className="mb-3 text-sm text-muted-foreground">These are not {brand} products.</p>}
              <div className={brand ? "" : "mt-3"}>
                <Grid hits={results.alternatives} />
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function Grid({ hits }: { hits: CatalogHit[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
      {hits.map((h) => (
        <ProductCard key={h.product.id} product={h.product} listing={h.listing} />
      ))}
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">{children}</span>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      {children}
    </div>
  );
}
