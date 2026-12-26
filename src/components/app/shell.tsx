import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Moon, Search, Sun, User } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { useSignIn } from "@/components/app/bits";
import { Logo } from "@/components/app/logo";
import { useCompare } from "@/components/app/product-card";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CURRENCIES, useCurrency } from "@/hooks/use-currency";
import { lovable } from "@/integrations/lovable-client";
import type { CurrencyCode } from "@/lib/catalog/types";

const NAV = [
  {
    group: "Shopping",
    items: [
      { to: "/search", label: "Discover" },
      { to: "/compare", label: "Compare" },
      { to: "/wishlist", label: "Wishlist" },
    ],
  },
  {
    group: "Business",
    items: [
      { to: "/winning-products", label: "Winning products" },
      { to: "/suppliers", label: "Suppliers" },
      { to: "/calculator", label: "Profit calculator" },
      { to: "/integrations", label: "Integrations" },
    ],
  },
] as const;

export function SearchBox({ large = false }: { large?: boolean }) {
  const navigate = useNavigate();
  const current = useRouterState({ select: (s) => (s.location.search as Record<string, unknown>)["q"] });
  const [q, setQ] = useState("");
  useEffect(() => {
    if (!large) setQ(current === undefined || current === null ? "" : String(current));
  }, [current, large]);
  return (
    <form
      role="search"
      className="relative w-full"
      onSubmit={(e) => {
        e.preventDefault();
        const text = q.trim();
        void navigate({ to: "/search", search: text ? { q: text } : {} });
      }}
    >
      <label className="sr-only" htmlFor={large ? "hero-search" : "top-search"}>
        Search products
      </label>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <input
        id={large ? "hero-search" : "top-search"}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={large ? "Try: wireless earbuds from Aurio under AED 400" : "Search products, brands or a barcode"}
        className={`w-full rounded-xl border border-input bg-card pl-9 text-foreground outline-hidden focus-visible:ring-3 focus-visible:ring-ring ${large ? "h-13 pr-28 text-base shadow-(--shadow-card)" : "h-10 pr-3 text-sm"}`}
      />
      {large && (
        <Button type="submit" className="absolute right-1.5 top-1/2 h-10 -translate-y-1/2">
          Search
        </Button>
      )}
    </form>
  );
}

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    let saved = false;
    try {
      saved = window.localStorage.getItem("fmp-theme") === "dark";
    } catch {
      saved = false;
    }
    setDark(saved);
    document.documentElement.classList.toggle("dark", saved);
  }, []);
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => {
        const next = !dark;
        setDark(next);
        document.documentElement.classList.toggle("dark", next);
        try {
          window.localStorage.setItem("fmp-theme", next ? "dark" : "light");
        } catch {
          // The choice lasts until the page reloads.
        }
      }}
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
  );
}

function Account() {
  const { data: session } = lovable.auth.useSession();
  const signIn = useSignIn();
  const user = session?.user;
  if (!user)
    return (
      <Button size="sm" onClick={signIn}>
        Sign in
      </Button>
    );
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Your account">
          <User className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <p className="truncate px-2 py-1.5 text-sm font-medium">{user.name || user.email || "Signed in"}</p>
        <DropdownMenuItem
          onSelect={() => {
            const result = lovable.auth.openAccount({ locale: "en" });
            if (result.error) toast.error(result.error.message);
          }}
        >
          Manage account
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            void lovable.auth.signOut({ callbackURL: "/" }).then((r) => {
              if (r.error) toast.error(r.error.message);
            });
          }}
        >
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function CompareTray() {
  const compare = useCompare();
  if (compare.ids.length === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-3 z-40 mx-auto flex w-fit max-w-[calc(100vw-1.5rem)] items-center gap-2 rounded-full border bg-card px-3 py-2 shadow-lg">
      <span className="text-sm font-medium">
        {compare.ids.length} {compare.ids.length === 1 ? "product" : "products"} to compare
      </span>
      <Button asChild size="sm">
        <Link to="/compare">Compare</Link>
      </Button>
      <Button size="sm" variant="ghost" onClick={compare.clear}>
        Clear
      </Button>
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const { currency, setCurrency } = useCurrency();
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5">
          <Link to="/" aria-label="FindMyProduct home" className="shrink-0">
            <Logo />
          </Link>
          <div className="order-3 w-full sm:order-none sm:w-auto sm:flex-1">
            <SearchBox />
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <Select value={currency} onValueChange={(v) => setCurrency(v as CurrencyCode)}>
              <SelectTrigger aria-label="Currency" className="h-9 w-21">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CURRENCIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <ThemeToggle />
            <Account />
          </div>
        </div>
        <nav aria-label="Main" className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 pb-2">
          {NAV.map((g, gi) => (
            <div key={g.group} className={`flex shrink-0 items-center gap-1 ${gi > 0 ? "ml-2 border-l pl-3" : ""}`}>
              <span className="mr-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{g.group}</span>
              {g.items.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                  activeProps={{ className: "bg-primary/10 text-primary" }}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </header>
      <p className="border-b border-warning/30 bg-warning/10 px-4 py-1.5 text-center text-xs text-foreground">
        Products, prices and suppliers shown here are demonstration data. No marketplace is connected yet.{" "}
        <Link to="/integrations" className="font-semibold text-primary underline-offset-2 hover:underline">
          See connections
        </Link>
      </p>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24">{children}</main>
      <footer className="border-t bg-card px-4 py-5 text-center text-xs text-muted-foreground">FindMyProduct · Discover Products. Compare Prices. Find Opportunities.</footer>
      <CompareTray />
    </div>
  );
}
