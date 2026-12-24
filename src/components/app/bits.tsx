import { useRouter } from "@tanstack/react-router";
import { Star } from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable-client";

export function DemoBadge({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full border border-warning/40 bg-warning/10 px-2 py-0.5 text-[11px] font-medium text-warning ${className}`}>
      Demonstration data
    </span>
  );
}

export function PageHeader({ title, intro, children, ai = false }: { title: string; intro?: string; children?: ReactNode; ai?: boolean }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        {ai && <span className="mb-2 inline-flex rounded-full bg-ai/15 px-2 py-0.5 text-[11px] font-semibold text-ai">AI feature</span>}
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {intro && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{intro}</p>}
      </div>
      {children}
    </div>
  );
}

export function Panel({ title, children, className = "", aside }: { title?: string; children: ReactNode; className?: string; aside?: ReactNode }) {
  return (
    <section className={`rounded-xl border bg-card p-4 shadow-(--shadow-card) sm:p-5 ${className}`}>
      {(title || aside) && (
        <div className="mb-3 flex items-center justify-between gap-2">
          {title && <h2 className="font-display text-base font-semibold">{title}</h2>}
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stars({ rating, count }: { rating: number | null; count: number | null }) {
  if (rating === null) return <span className="text-xs text-muted-foreground">No rating available</span>;
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
      <Star className="size-3.5 fill-warning text-warning" aria-hidden />
      <span className="font-medium text-foreground">{rating.toFixed(1)}</span>
      {count !== null && <span>({count})</span>}
    </span>
  );
}

export function useSignIn(): () => void {
  const router = useRouter();
  return () => {
    const callbackURL = window.location.pathname + window.location.search;
    void lovable.auth.signIn({ callbackURL, errorCallbackURL: "/sign-in", locale: "en" }).then((result) => {
      if (result.error) toast.error(result.error.message);
      else void router.invalidate();
    });
  };
}

export function SignInPrompt({ what }: { what: string }) {
  const signIn = useSignIn();
  return (
    <div className="rounded-xl border border-dashed bg-card p-8 text-center">
      <p className="font-display text-lg font-semibold">Sign in to {what}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">Your lists and saved work are stored with your account, so they follow you across devices.</p>
      <Button className="mt-4" onClick={signIn}>Sign in or create account</Button>
    </div>
  );
}
