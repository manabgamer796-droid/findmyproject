import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { DemoBadge, PageHeader, SignInPrompt } from "@/components/app/bits";
import { useWishlist } from "@/components/app/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useCurrency } from "@/hooks/use-currency";
import { useSavedItems, useUpdateSaved, useUserId } from "@/hooks/use-user-data";
import { bestListing, getProduct } from "@/lib/catalog/data";
import { isPriceAlertMet } from "@/lib/intel/alerts";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/wishlist")({
  head: () => seo("Wishlist", "Your saved products with the price you want to pay for each."),
  component: WishlistPage,
});

function WishlistPage() {
  const uid = useUserId();
  const saved = useSavedItems();
  const rows = (saved.data ?? []).filter((r) => r.kind === "product");
  return (
    <div>
      <PageHeader title="Wishlist" intro="Save products and set the price you want to pay. Targets are checked against the prices shown here each time you open this page; emails and phone alerts are not sent yet.">
        <DemoBadge />
      </PageHeader>
      {uid === null ? (
        <SignInPrompt what="keep a wishlist" />
      ) : saved.isLoading ? (
        <p className="text-sm text-muted-foreground">Loading your wishlist…</p>
      ) : saved.isError ? (
        <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm">Your wishlist could not be loaded. Please refresh the page.</p>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card p-8 text-center">
          <p className="font-display text-lg font-semibold">Your wishlist is empty</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">Press the heart on any product to save it here.</p>
          <Button asChild className="mt-4">
            <Link to="/search">Find products</Link>
          </Button>
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => (
            <Row key={r.id} id={r.id} itemId={r.item_id} target={r.target_price} alert={r.alert_enabled} />
          ))}
        </ul>
      )}
    </div>
  );
}

function Row({ id, itemId, target, alert }: { id: string; itemId: string; target: number | null; alert: boolean }) {
  const { money, rate, shown } = useCurrency();
  const update = useUpdateSaved();
  const wishlist = useWishlist();
  const product = getProduct(itemId);
  const best = bestListing(itemId);
  const [text, setText] = useState(target === null ? "" : String(Math.round(target * rate * 100) / 100));
  if (!product) return null;
  const met = alert && isPriceAlertMet(best?.price ?? null, target);
  const saveTarget = () => {
    const n = text.trim() === "" ? null : Number(text);
    if (n !== null && (!Number.isFinite(n) || n <= 0)) {
      toast.error("Enter a price above zero, or leave it empty.");
      return;
    }
    const next = n === null ? null : n / rate;
    if (next === target) return;
    update.mutate({ id, target_price: next }, { onSuccess: () => toast.success(n === null ? "Price target removed" : "Price target saved"), onError: () => toast.error("That could not be saved. Please try again.") });
  };
  return (
    <li className="grid gap-3 rounded-xl border bg-card p-3 shadow-(--shadow-card) sm:grid-cols-[5rem_minmax(0,1fr)_auto] sm:items-center">
      <img src={product.image} alt="" width={160} height={160} className="size-20 rounded-lg object-cover" />
      <div className="min-w-0">
        <Link to="/product/$id" params={{ id: product.id }} className="font-semibold hover:text-primary">
          {product.name}
        </Link>
        <p className="text-sm text-muted-foreground">{best ? `Lowest price now ${money(best.price)}` : "No offers available"}</p>
        {met && <p className="mt-1 inline-flex rounded-full bg-success/15 px-2 py-0.5 text-xs font-semibold text-success">Your price target is reached</p>}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-xs font-medium text-muted-foreground">
          Target price ({shown})
          <Input type="number" min={0} inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} onBlur={saveTarget} className="mt-1 w-32" />
        </label>
        <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          Watch
          <Switch checked={alert} onCheckedChange={(v) => update.mutate({ id, alert_enabled: v }, { onError: () => toast.error("That could not be saved. Please try again.") })} />
        </label>
        <Button variant="ghost" size="sm" onClick={() => wishlist.toggle(product.id)}>
          Remove
        </Button>
      </div>
    </li>
  );
}
