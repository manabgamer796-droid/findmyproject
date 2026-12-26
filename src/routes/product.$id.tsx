import { Link, createFileRoute, notFound } from "@tanstack/react-router";

import { DemoBadge, Panel, Stars } from "@/components/app/bits";
import { ProductGrid, useCompare, useWishlist } from "@/components/app/product-card";
import { Button } from "@/components/ui/button";
import { useCurrency } from "@/hooks/use-currency";
import { alternativesFor, getProduct, getRetailer, listingsFor, priceHistory, reviewSummary, totalCost } from "@/lib/catalog/data";
import { availabilityLabel, formatPercent } from "@/lib/format";
import { assessBuyTiming, assessDeal } from "@/lib/intel/price";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => {
    const product = getProduct(params.id);
    if (!product) throw notFound();
    return { name: product.name, description: product.description };
  },
  head: ({ loaderData }) => seo(loaderData?.name ?? "Product", loaderData?.description ?? "Product details and price comparison."),
  component: ProductPage,
  notFoundComponent: () => (
    <div className="p-8 text-center">
      <p className="font-display text-xl font-semibold">Product not found</p>
      <Link to="/" className="mt-3 inline-block text-sm text-primary">Back to shop</Link>
    </div>
  ),
  errorComponent: () => <p className="p-8 text-center text-sm text-muted-foreground">This product could not be loaded.</p>,
});

function ProductPage() {
  const { id } = Route.useParams();
  const { money } = useCurrency();
  const product = getProduct(id);
  const wishlist = useWishlist();
  const compare = useCompare();
  if (!product) return null;
  const reviews = reviewSummary(id);
  const alternatives = alternativesFor(id);
  const offers = listingsFor(id);
  const best = offers[0];
  const history = priceHistory(id);
  const deal = best ? assessDeal(history, best.price, best.listPrice) : null;
  const timing = best ? assessBuyTiming(history, best.price) : null;

  return (
    <div className="space-y-5">
      <Link to="/search" className="text-sm text-primary">← Back to products</Link>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="overflow-hidden rounded-xl border bg-muted">
          <img src={product.image} alt={product.name} width={800} height={800} className="aspect-square w-full object-cover" />
        </div>
        <div className="space-y-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{product.brandId} · {product.modelNumber}</p>
            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{product.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Stars rating={product.rating} count={product.ratingCount} />
              <DemoBadge />
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{product.description}</p>
          </div>
          {best && <p className="font-display text-3xl font-bold">{money(best.price)}</p>}
          <div className="flex flex-wrap gap-2">
            <Button aria-pressed={wishlist.has(id)} onClick={() => wishlist.toggle(id)}>{wishlist.has(id) ? "Saved to wishlist" : "Save to wishlist"}</Button>
            <Button variant="outline" aria-pressed={compare.has(id)} onClick={() => compare.toggle(id)}>{compare.has(id) ? "Added to compare" : "Compare"}</Button>
          </div>
          {deal && <Panel title="Is this a real deal?"><p className="text-sm text-muted-foreground">{deal.explanation}</p></Panel>}
          {timing && <Panel title="Best time to buy"><p className="text-sm text-muted-foreground">{timing.explanation}</p></Panel>}
          <Panel title="Specifications">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {Object.entries(product.specs).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-muted-foreground">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </div>
      </div>
      <Panel title="Compare offers" aside={<DemoBadge />}>
        <ul className="divide-y">
          {offers.map((o, i) => (
            <li key={o.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {getRetailer(o.retailerId)?.name}
                  {i === 0 && o.availability !== "out_of_stock" && <span className="ml-2 rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-semibold text-success">Lowest total</span>}
                </p>
                <p className="text-xs text-muted-foreground">
                  {availabilityLabel[o.availability]} · {o.shipping === null ? "Delivery cost not available" : o.shipping === 0 ? "Free delivery" : `Delivery ${money(o.shipping)}`}
                </p>
              </div>
              <div className="text-right">
                <p className="font-display text-base font-bold">{money(totalCost(o))}</p>
                <p className="text-xs text-muted-foreground">Price {money(o.price)}</p>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
      {reviews && (
        <Panel title="What reviews say" aside={<DemoBadge />}>
          <p className="text-sm text-muted-foreground">{reviews.summary}</p>
          <p className="mt-1 text-xs text-muted-foreground">Based on a sample of {reviews.sampleSize} of {reviews.totalReviews} reviews.</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-success">Often praised</p>
              <ul className="mt-1 space-y-1 text-sm">
                {reviews.positives.map((t) => (
                  <li key={t.label}>{t.label} <span className="text-muted-foreground">({formatPercent(t.share)})</span></li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-warning">Often criticised</p>
              <ul className="mt-1 space-y-1 text-sm">
                {reviews.negatives.map((t) => (
                  <li key={t.label}>{t.label} <span className="text-muted-foreground">({formatPercent(t.share)})</span></li>
                ))}
              </ul>
            </div>
          </div>
        </Panel>
      )}
      {alternatives.length > 0 && (
        <section aria-labelledby="alt-heading">
          <h2 id="alt-heading" className="mb-3 font-display text-lg font-semibold">Alternatives</h2>
          <ProductGrid products={alternatives} />
        </section>
      )}
    </div>
  );
}
