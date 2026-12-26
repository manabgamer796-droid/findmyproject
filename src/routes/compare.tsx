import { Link, createFileRoute } from "@tanstack/react-router";
import { X } from "lucide-react";

import { DemoBadge, PageHeader } from "@/components/app/bits";
import { useCompare } from "@/components/app/product-card";
import { Button } from "@/components/ui/button";
import { useCurrency } from "@/hooks/use-currency";
import { bestListing, getProduct, getRetailer, totalCost } from "@/lib/catalog/data";
import { availabilityLabel } from "@/lib/format";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/compare")({
  head: () => seo("Compare products", "Compare up to four products side by side on price, delivery, rating and specifications."),
  component: ComparePage,
});

function ComparePage() {
  const compare = useCompare();
  const { money } = useCurrency();
  const items = compare.ids.flatMap((id) => {
    const product = getProduct(id);
    return product ? [{ product, best: bestListing(id) }] : [];
  });
  const specKeys = [...new Set(items.flatMap((i) => Object.keys(i.product.specs)))];
  const cheapest = Math.min(...items.flatMap((i) => (i.best ? [totalCost(i.best)] : [])));

  if (items.length === 0)
    return (
      <div>
        <PageHeader title="Compare products" intro="Put up to four products next to each other." />
        <div className="rounded-xl border border-dashed bg-card p-8 text-center">
          <p className="font-display text-lg font-semibold">Nothing to compare yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">Press Compare on any product and it will appear here.</p>
          <Button asChild className="mt-4">
            <Link to="/search">Find products</Link>
          </Button>
        </div>
      </div>
    );

  const rows: { label: string; cell: (i: (typeof items)[number]) => React.ReactNode }[] = [
    { label: "Lowest total", cell: (i) => (i.best ? <span className={`font-display font-bold ${totalCost(i.best) === cheapest && items.length > 1 ? "text-success" : ""}`}>{money(totalCost(i.best))}</span> : "No offers") },
    { label: "Price", cell: (i) => (i.best ? money(i.best.price) : "Not available") },
    { label: "Delivery", cell: (i) => (!i.best || i.best.shipping === null ? "Not available" : i.best.shipping === 0 ? "Free" : money(i.best.shipping)) },
    { label: "Store", cell: (i) => (i.best ? (getRetailer(i.best.retailerId)?.name ?? "Not available") : "Not available") },
    { label: "Availability", cell: (i) => (i.best ? availabilityLabel[i.best.availability] : "Not available") },
    { label: "Rating", cell: (i) => (i.product.rating === null ? "Not available" : `${i.product.rating.toFixed(1)} (${i.product.ratingCount ?? 0})`) },
    { label: "Brand", cell: (i) => i.product.brandId },
    { label: "Category", cell: (i) => i.product.category },
    ...specKeys.map((k) => ({ label: k, cell: (i: (typeof items)[number]) => i.product.specs[k] ?? "Not listed" })),
  ];

  return (
    <div>
      <PageHeader title="Compare products" intro="Prices use each product's lowest total including delivery.">
        <div className="flex items-center gap-2">
          <DemoBadge />
          <Button variant="outline" size="sm" onClick={compare.clear}>
            Clear all
          </Button>
        </div>
      </PageHeader>
      <div className="overflow-x-auto rounded-xl border bg-card shadow-(--shadow-card)">
        <table className="w-full min-w-[40rem] text-sm">
          <thead>
            <tr>
              <th className="w-36 p-3 text-left align-bottom text-xs font-semibold uppercase tracking-wide text-muted-foreground">Product</th>
              {items.map(({ product }) => (
                <th key={product.id} className="p-3 text-left align-top font-normal">
                  <div className="relative">
                    <img src={product.image} alt={product.name} width={240} height={240} className="aspect-square w-full max-w-40 rounded-lg object-cover" />
                    <button type="button" aria-label={`Remove ${product.name} from comparison`} onClick={() => compare.toggle(product.id)} className="absolute right-0 top-0 grid size-8 place-items-center rounded-full border bg-card hover:text-destructive">
                      <X className="size-4" />
                    </button>
                  </div>
                  <Link to="/product/$id" params={{ id: product.id }} className="mt-2 block font-semibold hover:text-primary">
                    {product.name}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-t">
                <th scope="row" className="p-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {r.label}
                </th>
                {items.map((i) => (
                  <td key={i.product.id} className="p-3">
                    {r.cell(i)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
