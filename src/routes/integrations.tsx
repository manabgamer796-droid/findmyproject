import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { PageHeader, Panel } from "@/components/app/bits";
import { apiBaseUrl, checkBackend } from "@/lib/api/client";
import { listProviders } from "@/lib/catalog/data";
import type { ProviderGroup } from "@/lib/catalog/types";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/integrations")({
  head: () => seo("Integrations", "Which marketplaces and data services are connected to FindMyProduct, and what each one still needs."),
  component: IntegrationsPage,
});

const GROUPS: ProviderGroup[] = ["Data services", "UAE marketplaces", "International marketplaces", "Wholesale and dropshipping"];

function Pill({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${ok ? "bg-success/15 text-success" : "bg-muted text-muted-foreground"}`}>{children}</span>;
}

function IntegrationsPage() {
  const base = apiBaseUrl();
  const health = useQuery({ queryKey: ["backend-health", base], queryFn: checkBackend, enabled: base !== null, retry: 0, staleTime: 60_000 });
  const providers = listProviders();
  const connected = providers.filter((p) => p.status === "connected").length;

  return (
    <div className="space-y-5">
      <PageHeader title="Integrations" intro={`${connected} of ${providers.length} sources are connected. A source is only marked connected after it has really answered.`} />

      <Panel title="Your product service" aside={<Pill ok={health.isSuccess}>{base === null ? "Not set up" : health.isLoading ? "Checking…" : health.isSuccess ? "Connected" : "Not reachable"}</Pill>}>
        {base === null ? (
          <p className="text-sm text-muted-foreground">
            Your own product service is not connected. It needs to be running at a public web address, and that address saved here as <span className="font-medium text-foreground">VITE_API_BASE_URL</span>, together with its API documentation so each screen can be matched to the right request. Until then, products come from the demonstration catalogue and accounts, wishlists and calculations are stored by this app.
          </p>
        ) : health.isSuccess ? (
          <p className="text-sm text-muted-foreground">
            {health.data.title} (version {health.data.version}) answered at {base} and describes {health.data.endpoints} endpoints.
          </p>
        ) : health.isError ? (
          <p role="alert" className="text-sm text-muted-foreground">
            The service at {base} did not answer. {health.error.message}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">Checking {base}…</p>
        )}
      </Panel>

      {GROUPS.map((g) => (
        <Panel key={g} title={g}>
          <ul className="grid gap-2 sm:grid-cols-2">
            {providers
              .filter((p) => p.group === g)
              .map((p) => (
                <li key={p.id} className="rounded-lg border p-3">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                    <p className="truncate text-sm font-semibold">{p.name}</p>
                    <Pill ok={p.status === "connected"}>{p.status === "connected" ? "Connected" : "Not connected"}</Pill>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{p.capability}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{p.requirement}</p>
                </li>
              ))}
          </ul>
        </Panel>
      ))}
    </div>
  );
}
