import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { PageHeader, Panel, useSignIn } from "@/components/app/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrency } from "@/hooks/use-currency";
import { useCalculations, useDeleteCalculation, useSaveCalculation, useUserId } from "@/hooks/use-user-data";
import { formatDate, formatMoney, formatPercent } from "@/lib/format";
import { calculateProfit, emptyProfitInputs, type ProfitInputs } from "@/lib/intel/cost";
import { seo } from "@/lib/seo";

interface Prefill {
  /** Cost per unit and selling price in AED, passed from product research. */
  unit?: number;
  sell?: number;
  name?: string;
}

export const Route = createFileRoute("/calculator")({
  validateSearch: (s: Record<string, unknown>): Prefill => {
    const out: Prefill = {};
    const unit = Number(s["unit"]);
    const sell = Number(s["sell"]);
    if (s["unit"] !== undefined && Number.isFinite(unit) && unit >= 0) out.unit = unit;
    if (s["sell"] !== undefined && Number.isFinite(sell) && sell >= 0) out.sell = sell;
    if (typeof s["name"] === "string" && s["name"]) out.name = s["name"].slice(0, 120);
    return out;
  },
  head: () => seo("Profit calculator", "Work out landed cost, profit, margin, return on investment and break-even for a product."),
  component: CalculatorPage,
});

type Key = keyof ProfitInputs;
const FIELDS: { key: Key; label: string; hint: string; kind: "money" | "count" | "percent" }[] = [
  { key: "unitPrice", label: "Price per unit", hint: "What the supplier charges for one", kind: "money" },
  { key: "quantity", label: "Quantity", hint: "Units in this order", kind: "count" },
  { key: "sellingPrice", label: "Selling price per unit", hint: "What your customer pays", kind: "money" },
  { key: "shipping", label: "Shipping", hint: "Total for the order", kind: "money" },
  { key: "packaging", label: "Packaging", hint: "Total for the order", kind: "money" },
  { key: "customs", label: "Customs and taxes", hint: "Total you expect to pay; nothing is added for you", kind: "money" },
  { key: "advertising", label: "Advertising", hint: "Total for the order", kind: "money" },
  { key: "other", label: "Other costs", hint: "Anything else, in total", kind: "money" },
  { key: "marketplaceFeePct", label: "Marketplace fee", hint: "Percent of each sale", kind: "percent" },
  { key: "paymentFeePct", label: "Payment fee", hint: "Percent of each sale", kind: "percent" },
];

const blank = (): Record<Key, string> => Object.fromEntries(FIELDS.map((f) => [f.key, f.key === "quantity" ? "1" : ""])) as Record<Key, string>;
const r2 = (n: number): string => String(Math.round(n * 100) / 100);

function CalculatorPage() {
  const prefill = Route.useSearch();
  const { rate, shown } = useCurrency();
  const uid = useUserId();
  const signIn = useSignIn();
  const calcs = useCalculations();
  const save = useSaveCalculation();
  const remove = useDeleteCalculation();
  const [values, setValues] = useState<Record<Key, string>>(() => ({
    ...blank(),
    ...(prefill.unit !== undefined ? { unitPrice: r2(prefill.unit * rate) } : {}),
    ...(prefill.sell !== undefined ? { sellingPrice: r2(prefill.sell * rate) } : {}),
  }));
  const [name, setName] = useState(prefill.name ?? "");

  const inputs: ProfitInputs = { ...emptyProfitInputs };
  for (const f of FIELDS) {
    const n = Number(values[f.key]);
    inputs[f.key] = Number.isFinite(n) && n > 0 ? n : 0;
  }
  const result = calculateProfit(inputs);
  const m = (n: number | null) => (n === null ? "Not available" : formatMoney(n, shown));
  const ready = inputs.unitPrice > 0 && inputs.quantity > 0 && inputs.sellingPrice > 0;

  const onSave = () => {
    if (uid === null) {
      toast("Sign in to save calculations", { action: { label: "Sign in", onClick: signIn } });
      return;
    }
    if (!name.trim()) {
      toast.error("Give this calculation a name first.");
      return;
    }
    save.mutate({ name: name.trim(), currency: shown, inputs: { ...inputs } }, { onSuccess: () => toast.success("Calculation saved"), onError: () => toast.error("That could not be saved. Please try again.") });
  };

  return (
    <div>
      <PageHeader title="Profit calculator" intro={`Enter your own figures in ${shown}. Every result is worked out from what you type: an estimate, not a guaranteed profit.`} />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Panel title="Your figures">
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map((f) => (
              <label key={f.key} className="block text-sm font-medium">
                {f.label}
                {f.kind === "percent" ? " (%)" : f.kind === "money" ? ` (${shown})` : ""}
                <Input
                  type="number"
                  min={0}
                  step={f.kind === "count" ? 1 : "any"}
                  {...(f.kind === "percent" ? { max: 100 } : {})}
                  inputMode="decimal"
                  value={values[f.key]}
                  onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                  className="mt-1"
                />
                <span className="mt-1 block text-xs font-normal text-muted-foreground">{f.hint}</span>
              </label>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-end gap-2 border-t pt-4">
            <label className="min-w-0 flex-1 text-sm font-medium">
              Name
              <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} placeholder="For example: Earbuds, first order" className="mt-1" />
            </label>
            <Button onClick={onSave} disabled={save.isPending}>
              Save calculation
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setValues(blank());
                setName("");
              }}
            >
              Reset
            </Button>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Result" aside={<span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">Calculated</span>}>
            {!ready ? (
              <p className="text-sm text-muted-foreground">Enter a unit price, a quantity and a selling price to see the result.</p>
            ) : (
              <>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Estimated profit</p>
                <p className={`font-display text-4xl font-extrabold ${result.profit >= 0 ? "text-success" : "text-destructive"}`}>{m(result.profit)}</p>
                <dl className="mt-4 space-y-2 text-sm">
                  <Line label="Landed cost" value={m(result.landedCost)} />
                  <Line label="Landed cost per unit" value={m(result.landedCostPerUnit)} />
                  <Line label="Total investment" value={m(result.totalInvestment)} />
                  <Line label="Cost per unit" value={m(result.unitCost)} />
                  <Line label="Revenue" value={m(result.revenue)} />
                  <Line label="Fees" value={m(result.fees)} />
                  <Line label="Profit margin" value={result.margin === null ? "Not available" : formatPercent(result.margin, 1)} />
                  <Line label="Return on investment" value={result.roi === null ? "Not available" : formatPercent(result.roi, 1)} />
                  <Line label="Break-even" value={result.breakEvenUnits === null ? "Never at this price" : `${result.breakEvenUnits} units`} />
                </dl>
              </>
            )}
          </Panel>

          <Panel title="Saved calculations">
            {uid === null ? (
              <p className="text-sm text-muted-foreground">
                <button type="button" onClick={signIn} className="font-semibold text-primary hover:underline">
                  Sign in
                </button>{" "}
                to save calculations and open them again later.
              </p>
            ) : calcs.isLoading ? (
              <p className="text-sm text-muted-foreground">Loading…</p>
            ) : (calcs.data ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing saved yet.</p>
            ) : (
              <ul className="divide-y">
                {(calcs.data ?? []).map((c) => (
                  <li key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{c.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {c.currency} · {formatDate(c.created_at)}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const stored = (c.inputs ?? {}) as Record<string, unknown>;
                          const next = blank();
                          for (const f of FIELDS) {
                            const v = stored[f.key];
                            if (typeof v === "number" && v > 0) next[f.key] = String(v);
                          }
                          setValues(next);
                          setName(c.name);
                        }}
                      >
                        Open
                      </Button>
                      <Button size="sm" variant="ghost" aria-label={`Delete ${c.name}`} onClick={() => remove.mutate(c.id, { onSuccess: () => toast.success("Calculation deleted"), onError: () => toast.error("That could not be deleted.") })}>
                        Delete
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
