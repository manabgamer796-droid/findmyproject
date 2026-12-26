// One place for calls to the owner's own FastAPI service. Nothing here runs until
// VITE_API_BASE_URL names a public address; no endpoint paths are assumed beyond
// FastAPI's own /openapi.json, which is used to confirm the service answers.
export function apiBaseUrl(): string | null {
  const raw: unknown = import.meta.env["VITE_API_BASE_URL"];
  return typeof raw === "string" && raw.trim() ? raw.trim().replace(/\/+$/, "") : null;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number | null,
  ) {
    super(message);
  }
}

export interface ApiRequest {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** Bearer token of the signed-in user, when the endpoint needs one. */
  token?: string;
}

export async function apiFetch<T>(path: string, req: ApiRequest = {}): Promise<T> {
  const base = apiBaseUrl();
  if (base === null) throw new ApiError("The product service address is not set.", null);
  const headers: Record<string, string> = { Accept: "application/json" };
  if (req.body !== undefined) headers["Content-Type"] = "application/json";
  if (req.token) headers["Authorization"] = `Bearer ${req.token}`;
  let res: Response;
  try {
    res = await fetch(`${base}${path}`, { method: req.method ?? "GET", headers, ...(req.body !== undefined ? { body: JSON.stringify(req.body) } : {}) });
  } catch {
    throw new ApiError("The product service could not be reached.", null);
  }
  if (!res.ok) throw new ApiError(res.status === 401 ? "Your session has expired. Please sign in again." : `The product service answered with an error (${res.status}).`, res.status);
  return (await res.json()) as T;
}

export interface BackendInfo {
  title: string;
  version: string;
  endpoints: number;
}

/** Confirms the service answers by reading its published API description. */
export async function checkBackend(): Promise<BackendInfo> {
  const doc = await apiFetch<{ info?: { title?: string; version?: string }; paths?: Record<string, unknown> }>("/openapi.json");
  return { title: doc.info?.title ?? "Unnamed service", version: doc.info?.version ?? "unknown", endpoints: Object.keys(doc.paths ?? {}).length };
}
