import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";

import { DemoBadge, PageHeader } from "@/components/app/bits";
import { useSaved } from "@/components/app/product-card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCurrency } from "@/hooks/use-currency";
import { CATEGORIES, getProduct, getSupplier, listOpportunities } from "@/lib/catalog/data";
import { knownUnitCost, scoreOpportunity } from "@/lib/catalog/opportunity";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/winning-products")({
  validateSearch: (s: Record<string, unknown>): { category?: string } => (typeof s["category"] === "string" && s["category"] ? { category: s["category"] } : {}),
  head: () => seo("Find winning products", "Ranked product research with every score broken down into its evidence."),
  component: WinningPage,
});

function WinningPage() {
  const { category } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { money } = useCurrency();
  const saved = useSaved("opportunity", "your saved research");
  const ranked = useMemo(
    () =>
      listOpportunities()
        .map((o) => ({ o, score: scoreOpportunity(o) }))
        .sort((a, b) => (b.score.score ?? -1) - (a.score.score ?? -1)),
    [],
  );
  const shown = category ? ranked.filter((r) => r.o.category === category) : ranked;

  return (
    <div>
      <PageHeader title="Find winning products" intro="Each product is scored from the evidence available: price, demand, competition, supplier checks, shipping and costs. The score is a worked-out estimate, not a sales prediction, and a product with missing evidence gets no score.">
        <div className="flex items-center gap-2">
          <DemoBadge />
          <Select value={category ?? "any"} onValueChange={(v) => void navigate({ to: ".", search: v === "any" ? {} : { category: v }, replace: true })}>
            <SelectTrigger aria-label="Category" className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">All categories</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </PageHeader>

      {shown.length === 0 ? (
        <p className="rounded-xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">No researched products in this category.</p>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {shown.map(({ o, score }) => {
            const product = o.productId ? getProduct(o.productId) : undefined;
            const supplier = o.supplierId ? getSupplier(o.supplierId) : undefined;
            const cost = knownUnitCost(o);
            const isSaved = saved.has(o.id);
            return (
              <li key={o.id} className="rounded-xl border bg-card p-4 shadow-(--shadow-card)">
                <div className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-start gap-3">
                  {product ? <img src={product.image} alt="" width={144} height={144} loading="lazy" className="size-18 rounded-lg object-cover" /> : <span className="size-18 rounded-lg bg-muted" />}
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{o.category}</p>
                    <h2 className="font-display text-base font-semibold leading-snug">{o.title}</h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {cost === null ? "Cost not available" : `Known cost ${money(cost)} per unit`}
                      {o.targetPrice !== null && ` · sells around ${money(o.targetPrice)}`}
                    </p>
                    <p className="text-xs text-muted-foreground">{supplier ? `Supplier: ${supplier.name}` : "No supplier on record"}</p>
                  </div>
                  <div className="text-right">
                    {score.score === null ? (
                      <p className="max-w-24 text-xs font-medium text-muted-foreground">Not enough evidence to score</p>
                    ) : (
                      <>
                        <p className="font-display text-3xl font-extrabold text-primary">{score.score}</p>
                        <p className="text-[11px] uppercase tracking-wide text-muted-foreground">out of 100</p>
                      </>
                    )}
                  </div>
                </div>

                <dl className="mt-4 space-y-1.5">
                  {score.components.map((c) => (
                    <div key={c.key} className="grid grid-cols-[9.5rem_minmax(0,1fr)_2.5rem] items-center gap-2 text-xs" title={c.detail}>
                      <dt className="truncate text-muted-foreground">{c.label}</dt>
                      <dd className="h-1.5 overflow-hidden rounded-full bg-muted">{c.score !== null && <div className="h-full rounded-full bg-primary" style={{ width: `${c.score}%` }} />}</dd>
                      <dd className="text-right font-medium">{c.score === null ? "n/a" : c.score}</dd>
                    </div>
                  ))}
                </dl>

                <p className="mt-3 text-sm text-muted-foreground">{score.explanation}</p>
                {score.missing.length > 0 && <p className="mt-2 text-xs text-warning">Missing evidence: {score.missing.join(", ")}</p>}
                {score.risks.length > 0 && <p className="mt-1 text-xs text-muted-foreground">Risks: {score.risks.join("; ")}</p>}

                <div className="mt-4 flex flex-wrap gap-2">
                  {cost !== null && o.targetPrice !== null && (
                    <Button asChild size="sm">
                      <Link to="/calculator" search={{ unit: cost, sell: o.targetPrice, name: o.title }}>
                        Work out profit
                      </Link>
                    </Button>
                  )}
                  {product && (
                    <Button asChild size="sm" variant="outline">
                      <Link to="/product/$id" params={{ id: product.id }}>
                        View product
                      </Link>
                    </Button>
                  )}
                  <Button size="sm" variant={isSaved ? "secondary" : "outline"} aria-pressed={isSaved} onClick={() => saved.toggle(o.id)}>
                    {isSaved ? "Saved" : "Save"}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
