import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { ProductGrid } from "@/components/app/product-card";
import { CATEGORIES, searchProducts } from "@/lib/catalog/data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => seo("Shop", "Discover Products. Compare Prices. Find Opportunities."),
  component: Home,
});

function Home() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string | undefined>();
  const products = searchProducts(q, category);
  return (
    <div className="space-y-6">
      <section className="rounded-2xl p-6 text-sidebar-primary-foreground sm:p-10" style={{ background: "var(--gradient-hero)" }}>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Find the right product at the right price</h1>
        <p className="mt-2 max-w-xl text-sm text-sidebar-foreground">Discover Products. Compare Prices. Find Opportunities.</p>
        <label className="mt-5 block max-w-2xl">
          <span className="sr-only">Search products</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by product, brand, model or barcode"
            className="h-12 w-full rounded-xl border border-input bg-card px-4 text-base text-foreground outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
          />
        </label>
      </section>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[undefined, ...CATEGORIES].map((c) => (
          <button
            key={c ?? "all"}
            type="button"
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
            className={`h-9 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors ${category === c ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-accent"}`}
          >
            {c ?? "All products"}
          </button>
        ))}
      </div>
      {products.length > 0 ? (
        <ProductGrid products={products} />
      ) : (
        <p className="rounded-xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">No products match your search.</p>
      )}
    </div>
  );
}
