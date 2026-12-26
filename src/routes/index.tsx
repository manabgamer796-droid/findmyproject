import { Link, createFileRoute } from "@tanstack/react-router";
import { BarChart3, Calculator, GitCompareArrows, Heart, Search, ShieldCheck } from "lucide-react";

import { DemoBadge } from "@/components/app/bits";
import { ProductGrid } from "@/components/app/product-card";
import { SearchBox } from "@/components/app/shell";
import { CATEGORIES, listProducts } from "@/lib/catalog/data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => seo("Product research and price comparison", "Discover Products. Compare Prices. Find Opportunities."),
  component: Home,
});

const EXAMPLES = ["wireless earbuds under AED 400", "Kesto kitchen appliances", "laptop between AED 2000 and AED 4000"];

const TOOLS = [
  { to: "/search", icon: Search, group: "Shopping", title: "Discover products", text: "Search in plain words with brand, budget and store filters." },
  { to: "/compare", icon: GitCompareArrows, group: "Shopping", title: "Compare side by side", text: "Put up to four products next to each other." },
  { to: "/wishlist", icon: Heart, group: "Shopping", title: "Wishlist and price targets", text: "Save products and set the price you want to pay." },
  { to: "/winning-products", icon: BarChart3, group: "Business", title: "Find winning products", text: "Ranked research with every score explained." },
  { to: "/suppliers", icon: ShieldCheck, group: "Business", title: "Supplier trust checker", text: "See which supplier claims are verified and which are not." },
  { to: "/calculator", icon: Calculator, group: "Business", title: "Profit calculator", text: "Landed cost, profit, margin, return and break-even." },
] as const;

function Home() {
  return (
    <div className="space-y-8">
      <section className="rounded-3xl border bg-linear-to-br from-primary/10 via-card to-cyan/10 p-6 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">Dropshipping and product research</p>
        <h1 className="mt-2 max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-5xl">Find products worth buying and products worth selling</h1>
        <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">Describe what you need in your own words. FindMyProduct reads the product, the brand and your budget, then compares the offers.</p>
        <div className="mt-6 max-w-2xl">
          <SearchBox large />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLES.map((q) => (
            <Link key={q} to="/search" search={{ q }} className="rounded-full border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary">
              {q}
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="tools-heading">
        <h2 id="tools-heading" className="font-display text-xl font-bold">
          What you can do
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((t) => (
            <Link key={t.to} to={t.to} className="group rounded-xl border bg-card p-4 shadow-(--shadow-card) transition-all hover:-translate-y-0.5 hover:border-primary/50 motion-reduce:transform-none">
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <t.icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{t.group}</p>
                  <p className="font-display font-semibold group-hover:text-primary">{t.title}</p>
                </div>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{t.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="cats-heading">
        <h2 id="cats-heading" className="font-display text-xl font-bold">
          Browse by category
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Link key={c} to="/search" search={{ category: c }} className="rounded-full border bg-card px-4 py-2 text-sm font-medium transition-colors hover:border-primary hover:text-primary">
              {c}
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="catalogue-heading">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h2 id="catalogue-heading" className="font-display text-xl font-bold">
            In the catalogue
          </h2>
          <DemoBadge />
        </div>
        <ProductGrid products={listProducts().slice(0, 10)} />
      </section>
    </div>
  );
}
