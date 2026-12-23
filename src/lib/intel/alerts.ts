// Alert rules, evaluated against the current catalogue when the alerts page is opened.

/** A price alert is met when a current price exists and is at or below the target. */
export function isPriceAlertMet(currentPrice: number | null, target: number | null): boolean {
  return currentPrice !== null && target !== null && currentPrice <= target;
}

/** An opportunity alert is met when a score exists and reaches the minimum the user set. */
export function isScoreAlertMet(score: number | null, minimum: number | null): boolean {
  return score !== null && minimum !== null && score >= minimum;
}
