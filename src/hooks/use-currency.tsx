import { useQuery } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import type { CurrencyCode } from "@/lib/catalog/types";
import { formatMoney } from "@/lib/format";

export const CURRENCIES: CurrencyCode[] = ["AED", "USD", "GBP", "EUR", "SAR", "INR"];

interface Rates {
  rates: Record<string, number>;
  updated: string;
}

interface CurrencyState {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  /** Formats an amount given in AED in the chosen currency; falls back to AED without a rate. */
  money: (aed: number) => string;
  /** Units of the chosen currency per 1 AED; 1 when no rate is loaded and amounts stay in AED. */
  rate: number;
  /** The currency amounts are really shown in: the chosen one, or AED without a rate. */
  shown: CurrencyCode;
  ratesUpdated: string | null;
  ratesFailed: boolean;
}

const Ctx = createContext<CurrencyState | null>(null);

// Real exchange rates from the public ExchangeRate-API endpoint, base AED.
async function fetchRates(): Promise<Rates> {
  const res = await fetch("https://open.er-api.com/v6/latest/AED");
  if (!res.ok) throw new Error("Exchange rates are unavailable");
  const body = (await res.json()) as { result?: string; rates?: Record<string, number>; time_last_update_utc?: string };
  if (body.result !== "success" || !body.rates) throw new Error("Exchange rates are unavailable");
  return { rates: body.rates, updated: body.time_last_update_utc ?? "" };
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("AED");
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("fmp-currency") as CurrencyCode | null;
      if (saved && CURRENCIES.includes(saved)) setCurrencyState(saved);
    } catch {
      // keep AED
    }
  }, []);
  const rates = useQuery({ queryKey: ["fx", "AED"], queryFn: fetchRates, enabled: currency !== "AED", staleTime: 6 * 3600_000, retry: 1 });

  const value = useMemo<CurrencyState>(() => {
    const rate = currency === "AED" ? 1 : rates.data?.rates[currency];
    return {
      currency,
      setCurrency: (c) => {
        setCurrencyState(c);
        try {
          window.localStorage.setItem("fmp-currency", c);
        } catch {
          // not saved
        }
      },
      rate: rate ?? 1,
      shown: rate ? currency : "AED",
      money: (aed) => (rate ? formatMoney(aed * rate, currency) : formatMoney(aed, "AED")),
      ratesUpdated: currency !== "AED" && rates.data ? rates.data.updated : null,
      ratesFailed: currency !== "AED" && rates.isError,
    };
  }, [currency, rates.data, rates.isError]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCurrency(): CurrencyState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCurrency needs CurrencyProvider");
  return v;
}
