import { createFileRoute } from "@tanstack/react-router";
import { CircleAlert, CircleCheck, CircleHelp } from "lucide-react";

import { DemoBadge, PageHeader } from "@/components/app/bits";
import { useSaved } from "@/components/app/product-card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIES, listSuppliers } from "@/lib/catalog/data";
import type { Category, EvidenceStatus } from "@/lib/catalog/types";
import { formatPercent } from "@/lib/format";
import { assessSupplier } from "@/lib/intel/supplier";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/suppliers")({
  validateSearch: (s: Record<string, unknown>): { category?: string } => (typeof s["category"] === "string" && s["category"] ? { category: s["category"] } : {}),
  head: () => seo("Supplier trust checker", "See which supplier claims are verified, which are unverified and which have no evidence."),
  component: SuppliersPage,
});

const STATUS: Record<EvidenceStatus, { label: string; cls: string; Icon: typeof CircleCheck }> = {
  verified: { label: "Verified", cls: "text-success", Icon: CircleCheck },
  unverified: { label: "Claimed, not verified", cls: "text-warning", Icon: CircleAlert },
  unavailable: { label: "No evidence", cls: "text-muted-foreground", Icon: CircleHelp },
};

function SuppliersPage() {
  const { category } = Route.useSearch();
  const navigate = Route.useNavigate();
  const saved = useSaved("supplier", "your saved suppliers");
  const suppliers = listSuppliers().filter((s) => !category || s.categories.includes(category as Category));
  const fact = (v: string | null) => v ?? "Not available";

  return (
    <div>
      <PageHeader title="Supplier trust checker" intro="This shows the evidence on record for each supplier and the risks it points to. It does not guarantee that a supplier is reliable.">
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
      {suppliers.length === 0 ? (
        <p className="rounded-xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">No suppliers on record for this category.</p>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {suppliers.map((s) => {
            const a = assessSupplier(s);
            const isSaved = saved.has(s.id);
            return (
              <li key={s.id} className="rounded-xl border bg-card p-4 shadow-(--shadow-card)">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-semibold">{s.name}</h2>
                    <p className="text-xs text-muted-foreground">
                      {s.country} · {s.categories.join(", ")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-2xl font-extrabold text-primary">{a.verifiedShare === null ? "n/a" : formatPercent(a.verifiedShare)}</p>
                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">checks verified</p>
                  </div>
                </div>
                <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                  {s.evidence.map((e) => {
                    const st = STATUS[e.status];
                    return (
                      <li key={e.label} className="flex items-center gap-2 text-sm">
                        <st.Icon className={`size-4 shrink-0 ${st.cls}`} aria-hidden />
                        <span className="min-w-0">
                          {e.label}: <span className={`font-medium ${st.cls}`}>{st.label}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t pt-3 text-sm sm:grid-cols-3">
                  <Fact label="Years active" value={fact(s.yearsActive === null ? null : String(s.yearsActive))} />
                  <Fact label="On-time delivery" value={fact(s.onTimeRate === null ? null : formatPercent(s.onTimeRate))} />
                  <Fact label="Replies within" value={fact(s.responseHours === null ? null : `${s.responseHours} hours`)} />
                  <Fact label="Disputes" value={fact(s.disputeRate === null ? null : formatPercent(s.disputeRate))} />
                  <Fact label="Minimum order" value={fact(s.minimumOrder === null ? null : `${s.minimumOrder} units`)} />
                  <Fact label="Team size" value={fact(s.employees)} />
                </dl>
                {a.signals.filter((x) => x.level !== "positive").length > 0 && (
                  <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
                    {a.signals
                      .filter((x) => x.level !== "positive")
                      .map((x) => (
                        <li key={`${x.label}-${x.detail}`}>
                          <span className={x.level === "risk" ? "font-semibold text-warning" : "font-semibold"}>{x.label}:</span> {x.detail}
                        </li>
                      ))}
                  </ul>
                )}
                <Button className="mt-4" size="sm" variant={isSaved ? "secondary" : "outline"} aria-pressed={isSaved} onClick={() => saved.toggle(s.id)}>
                  {isSaved ? "Saved" : "Save supplier"}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
