// Price intelligence computed from price observations. Nothing here invents data: every
// function returns an "insufficient" result when the history is too short.

export interface PricePoint {
  observedAt: string;
  price: number;
}

export const MIN_OBSERVATIONS = 8;

const median = (values: number[]): number => {
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  const hi = s[mid] ?? 0;
  if (s.length % 2 === 1) return hi;
  return ((s[mid - 1] ?? hi) + hi) / 2;
};

export type DealVerdict = "genuine" | "typical" | "inflated_reference" | "above_usual" | "insufficient";

export interface DealAssessment {
  verdict: DealVerdict;
  median: number | null;
  lowest: number | null;
  highest: number | null;
  /** Current price against the median: -0.1 means 10% below. */
  versusMedian: number | null;
  observations: number;
  explanation: string;
}

/**
 * Real Deal Detector. Compares the current price with the median of the observed history,
 * and checks an advertised "was" price against prices that were actually observed.
 */
export function assessDeal(
  history: PricePoint[],
  currentPrice: number,
  advertisedWasPrice: number | null,
): DealAssessment {
  const prices = history.map((p) => p.price);
  if (prices.length < MIN_OBSERVATIONS) {
    return {
      verdict: "insufficient",
      median: null,
      lowest: null,
      highest: null,
      versusMedian: null,
      observations: prices.length,
      explanation: `Only ${prices.length} price observations are available; at least ${MIN_OBSERVATIONS} are needed to judge a discount.`,
    };
  }
  const med = median(prices);
  const lowest = Math.min(...prices);
  const highest = Math.max(...prices);
  const versusMedian = (currentPrice - med) / med;
  const base = { median: med, lowest, highest, versusMedian, observations: prices.length };
  const pct = `${Math.abs(versusMedian * 100).toFixed(0)}%`;

  if (versusMedian <= -0.07) {
    return {
      ...base,
      verdict: "genuine",
      explanation: `The current price is ${pct} below the median observed price, so the saving is real against recent history.`,
    };
  }
  if (advertisedWasPrice !== null && advertisedWasPrice > highest * 1.02) {
    return {
      ...base,
      verdict: "inflated_reference",
      explanation:
        "The advertised original price is higher than any price observed in the history, and the current price is close to the usual price. The discount is smaller than it looks.",
    };
  }
  if (versusMedian >= 0.07) {
    return {
      ...base,
      verdict: "above_usual",
      explanation: `The current price is ${pct} above the median observed price.`,
    };
  }
  return {
    ...base,
    verdict: "typical",
    explanation: "The current price is within 7% of the median observed price: a usual price, not a special deal.",
  };
}

export interface Regression {
  slope: number;
  intercept: number;
  r2: number;
  residualStd: number;
}

export function linearRegression(values: number[]): Regression | null {
  const n = values.length;
  if (n < 3) return null;
  const meanX = (n - 1) / 2;
  const meanY = values.reduce((a, b) => a + b, 0) / n;
  let sxy = 0;
  let sxx = 0;
  values.forEach((y, x) => {
    sxy += (x - meanX) * (y - meanY);
    sxx += (x - meanX) ** 2;
  });
  const slope = sxx === 0 ? 0 : sxy / sxx;
  const intercept = meanY - slope * meanX;
  let ssRes = 0;
  let ssTot = 0;
  values.forEach((y, x) => {
    ssRes += (y - (intercept + slope * x)) ** 2;
    ssTot += (y - meanY) ** 2;
  });
  return {
    slope,
    intercept,
    r2: ssTot === 0 ? 0 : Math.max(0, 1 - ssRes / ssTot),
    residualStd: Math.sqrt(ssRes / n),
  };
}

export type Confidence = "low" | "medium" | "high";

export interface ForecastPoint {
  step: number;
  value: number;
  low: number;
  high: number;
}

export interface Forecast {
  points: ForecastPoint[];
  confidence: Confidence;
  r2: number;
  slope: number;
}

/** Straight-line projection of the recent trend with a band of one residual deviation. An estimate, never a fact. */
export function forecast(values: number[], steps: number, window = 12): Forecast | null {
  const recent = values.slice(-window);
  const fit = linearRegression(recent);
  if (!fit || recent.length < MIN_OBSERVATIONS) return null;
  const points: ForecastPoint[] = [];
  for (let i = 1; i <= steps; i++) {
    const value = fit.intercept + fit.slope * (recent.length - 1 + i);
    const spread = fit.residualStd * (1 + i * 0.25);
    points.push({ step: i, value: Math.max(0, value), low: Math.max(0, value - spread), high: value + spread });
  }
  const confidence: Confidence = fit.r2 >= 0.6 ? "high" : fit.r2 >= 0.3 ? "medium" : "low";
  return { points, confidence, r2: fit.r2, slope: fit.slope };
}

export type BuyAdvice = "buy_now" | "fair" | "wait" | "insufficient";

export interface BuyTiming {
  advice: BuyAdvice;
  /** Where the current price sits in the observed range: 0 is the lowest seen, 1 the highest. */
  position: number | null;
  weeklyTrend: number | null;
  confidence: Confidence | null;
  explanation: string;
}

export function assessBuyTiming(history: PricePoint[], currentPrice: number): BuyTiming {
  const prices = history.map((p) => p.price);
  if (prices.length < MIN_OBSERVATIONS) {
    return {
      advice: "insufficient",
      position: null,
      weeklyTrend: null,
      confidence: null,
      explanation: "There is not enough price history to give a timing recommendation.",
    };
  }
  const lowest = Math.min(...prices);
  const highest = Math.max(...prices);
  const position = highest === lowest ? 0.5 : (currentPrice - lowest) / (highest - lowest);
  const fit = linearRegression(prices.slice(-8));
  const weeklyTrend = fit ? fit.slope / currentPrice : 0;
  const confidence: Confidence = prices.length >= 20 ? "high" : prices.length >= 12 ? "medium" : "low";
  if (position <= 0.25) {
    return {
      advice: "buy_now",
      position,
      weeklyTrend,
      confidence,
      explanation: "The current price is in the lowest quarter of the observed price range.",
    };
  }
  if (position >= 0.6 && weeklyTrend < 0) {
    return {
      advice: "wait",
      position,
      weeklyTrend,
      confidence,
      explanation:
        "The current price is in the upper part of the observed range and the recent trend is downward, so waiting may pay off.",
    };
  }
  return {
    advice: "fair",
    position,
    weeklyTrend,
    confidence,
    explanation: "The current price is in the middle of the observed range, with no strong signal to wait.",
  };
}
