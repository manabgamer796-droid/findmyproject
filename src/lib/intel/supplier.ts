// Supplier Trust Checker: reports evidence and risk signals. It never guarantees reliability.
import type { EvidenceStatus } from "@/lib/catalog/types";

export interface TrustSignal {
  label: string;
  level: "positive" | "risk" | "unknown";
  detail: string;
}

export interface SupplierFacts {
  evidence: { label: string; status: EvidenceStatus }[];
  yearsActive: number | null;
  onTimeRate: number | null;
  responseHours: number | null;
  disputeRate: number | null;
}

export interface SupplierAssessment {
  /** Share of checks with verified evidence; null when no check exists. */
  verifiedShare: number | null;
  signals: TrustSignal[];
}

export function assessSupplier(s: SupplierFacts): SupplierAssessment {
  const verified = s.evidence.filter((e) => e.status === "verified").length;
  const verifiedShare = s.evidence.length > 0 ? verified / s.evidence.length : null;
  const signals: TrustSignal[] = [];
  s.evidence.forEach((e) => {
    if (e.status === "unverified")
      signals.push({ label: e.label, level: "risk", detail: "Claimed by the supplier but not verified" });
    if (e.status === "unavailable")
      signals.push({ label: e.label, level: "unknown", detail: "No evidence available" });
  });
  if (s.yearsActive === null) signals.push({ label: "Trading history", level: "unknown", detail: "Not available" });
  else if (s.yearsActive < 2)
    signals.push({ label: "Trading history", level: "risk", detail: `Active for ${s.yearsActive} year(s)` });
  else if (s.yearsActive >= 5)
    signals.push({ label: "Trading history", level: "positive", detail: `Active for ${s.yearsActive} years` });
  if (s.onTimeRate === null) signals.push({ label: "On-time delivery", level: "unknown", detail: "Not available" });
  else if (s.onTimeRate >= 0.9)
    signals.push({ label: "On-time delivery", level: "positive", detail: `${Math.round(s.onTimeRate * 100)}% on time` });
  else if (s.onTimeRate < 0.8)
    signals.push({ label: "On-time delivery", level: "risk", detail: `${Math.round(s.onTimeRate * 100)}% on time` });
  if (s.disputeRate === null) signals.push({ label: "Disputes", level: "unknown", detail: "Not available" });
  else if (s.disputeRate > 0.05)
    signals.push({ label: "Disputes", level: "risk", detail: `${(s.disputeRate * 100).toFixed(1)}% of orders disputed` });
  else signals.push({ label: "Disputes", level: "positive", detail: `${(s.disputeRate * 100).toFixed(1)}% of orders disputed` });
  if (s.responseHours !== null && s.responseHours > 48)
    signals.push({ label: "Response time", level: "risk", detail: `Replies in about ${s.responseHours} hours` });
  return { verifiedShare, signals };
}
