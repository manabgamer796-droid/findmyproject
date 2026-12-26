import { useCallback, useEffect, useState } from "react";

import { LogoMark } from "@/components/app/logo";
import { Button } from "@/components/ui/button";

const KEY = "fmp-intro-seen";
const POINTS = ["Search in plain words", "Compare offers side by side", "Research products to sell"];

/** A short welcome shown once per browser; it closes by itself or with Skip. */
export function Intro() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      if (!window.localStorage.getItem(KEY)) setShow(true);
    } catch {
      // Without storage the welcome is skipped rather than shown on every visit.
    }
  }, []);
  const close = useCallback(() => {
    setShow(false);
    try {
      window.localStorage.setItem(KEY, "1");
    } catch {
      // nothing to remember
    }
  }, []);
  useEffect(() => {
    if (!show) return;
    const t = window.setTimeout(close, 4200);
    return () => window.clearTimeout(t);
  }, [show, close]);
  if (!show) return null;
  return (
    <div role="dialog" aria-modal="true" aria-label="Welcome to FindMyProduct" className="fixed inset-0 z-50 grid place-items-center bg-background px-6">
      <div className="w-full max-w-md text-center">
        <LogoMark className="mx-auto size-20 animate-float motion-reduce:animate-none" />
        <p className="mt-5 font-display text-3xl font-bold tracking-tight animate-rise">
          FindMy<span className="text-primary">Product</span>
        </p>
        <p className="mt-2 text-sm text-muted-foreground animate-rise">Discover Products. Compare Prices. Find Opportunities.</p>
        <ul className="mt-6 space-y-2">
          {POINTS.map((p, i) => (
            <li key={p} className="rounded-xl border bg-card px-4 py-2.5 text-sm font-medium animate-rise" style={{ animationDelay: `${0.25 + i * 0.25}s` }}>
              {p}
            </li>
          ))}
        </ul>
        <div className="mt-6 h-1 overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-primary animate-fill" />
        </div>
        <Button variant="ghost" className="mt-4" onClick={close}>
          Skip intro
        </Button>
      </div>
    </div>
  );
}
