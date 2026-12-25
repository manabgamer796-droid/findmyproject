import { Link } from "@tanstack/react-router";
import { GitCompareArrows, Heart } from "lucide-react";
import { toast } from "sonner";

import { Stars, useSignIn } from "@/components/app/bits";
import { useCurrency } from "@/hooks/use-currency";
import { COMPARE_KEY, COMPARE_MAX, useLocalList } from "@/hooks/use-local-list";
import { useSavedItems, useToggleSaved, useUserId } from "@/hooks/use-user-data";
import { bestListing, getRetailer, priceHistory } from "@/lib/catalog/data";
import type { Product, ProductListing } from "@/lib/catalog/types";
import { availabilityLabel } from "@/lib/format";
import { assessDeal } from "@/lib/intel/price";

/** Saved items of one kind (product, opportunity, supplier) for the signed-in user. */
export function useSaved(kind: string, listName: string) {
  const uid = useUserId();
  const saved = useSavedItems();
  const toggle = useToggleSaved();
  const signIn = useSignIn();
  const ids = new Set((saved.data ?? []).filter((s) => s.kind === kind).map((s) => s.item_id));
  return {
    has: (id: string) => ids.has(id),
    toggle: (id: string) => {
      if (uid === null) {
        toast(`Sign in to save to ${listName}`, { action: { label: "Sign in", onClick: signIn } });
        return;
      }
      toggle.mutate(
        { kind, itemId: id },
        {
          onSuccess: (r) => toast.success(r.saved ? `Saved to ${listName}` : `Removed from ${listName}`),
          onError: () => toast.error("That could not be saved. Please try again."),
        },
      );
    },
  };
}

export function useWishlist() {
  return useSaved("product", "your wishlist");
}

export function useCompare() {
  const [ids, setIds] = useLocalList(COMPARE_KEY, COMPARE_MAX);
  return {
    ids,
    has: (id: string) => ids.includes(id),
    clear: () => setIds([]),
    toggle: (id: string) => {
      if (ids.includes(id)) setIds(ids.filter((x) => x !== id));
      else if (ids.length >= COMPARE_MAX) toast(`You can compare up to ${COMPARE_MAX} products at a time`);
      else setIds([...ids, id]);
    },
  };
}

export function ProductCard({ product, listing }: { product: Product; listing?: ProductListing }) {
  const { money } = useCurrency();
  const wishlist = useWishlist();
  const compare = useCompare();
  const best = listing ?? bestListing(product.id);
  const retailer = best ? getRetailer(best.retailerId) : undefined;
  const deal = best ? assessDeal(priceHistory(product.id), best.price, best.listPrice) : null;
  const saved = wishlist.has(product.id);
  const comparing = compare.has(product.id);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border bg-card shadow-(--shadow-card) transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg motion-reduce:transform-none">
      <Link to="/product/$id" params={{ id: product.id }} className="block aspect-square overflow-hidden bg-muted">
        <img src={product.image} alt={product.name} loading="lazy" width={480} height={480} className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />
      </Link>
      {deal?.verdict === "genuine" && deal.versusMedian !== null && (
        <span className="absolute left-2 top-2 rounded-full bg-success px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
          {Math.round(Math.abs(deal.versusMedian) * 100)}% below usual
        </span>
      )}
      <button
        type="button"
        aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        aria-pressed={saved}
        onClick={() => wishlist.toggle(product.id)}
        className="absolute right-2 top-2 grid size-9 place-items-center rounded-full bg-card/90 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:text-destructive"
      >
        <Heart className={`size-4 ${saved ? "fill-destructive text-destructive" : ""}`} />
      </button>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <p className="truncate text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          {product.brandId} · {product.modelNumber}
        </p>
        <Link to="/product/$id" params={{ id: product.id }} className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 hover:text-primary">
          {product.name}
        </Link>
        <Stars rating={product.rating} count={product.ratingCount} />
        {best ? (
          <div className="mt-auto pt-1">
            <p className="font-display text-lg font-bold">{money(best.price)}</p>
            <p className="truncate text-xs text-muted-foreground">
              {retailer?.name} · {availabilityLabel[best.availability]}
            </p>
            <p className="text-xs text-muted-foreground">
              {best.shipping === null ? "Delivery cost not available" : best.shipping === 0 ? "Free delivery" : `Delivery ${money(best.shipping)}`}
            </p>
          </div>
        ) : (
          <p className="mt-auto text-sm text-muted-foreground">No offers available</p>
        )}
        <button
          type="button"
          aria-pressed={comparing}
          onClick={() => compare.toggle(product.id)}
          className={`mt-2 inline-flex h-9 items-center justify-center gap-1.5 rounded-md border text-xs font-medium transition-colors ${comparing ? "border-primary bg-primary/10 text-primary" : "hover:bg-accent"}`}
        >
          <GitCompareArrows className="size-3.5" />
          {comparing ? "Added to compare" : "Compare"}
        </button>
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
