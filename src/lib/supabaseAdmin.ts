/**
 * Server-only zero-dependency Supabase PostgREST client for Member Core v2.
 * Supports modern `sb_secret_...` API keys (exclusively via `apikey` header — NOT Bearer JWT).
 * Never import this file from any Client Component.
 */

export type SupabaseQueryResult<T = unknown> = {
  ok: boolean;
  status: number;
  data: T | null;
  error?: string;
};

function getConfig() {
  const url = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  return { url, key, configured: Boolean(url && key) };
}

export function isSupabaseAdminConfigured(): boolean {
  return getConfig().configured;
}

function buildHeaders(key: string, extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: key,
    "Content-Type": "application/json",
    Accept: "application/json",
    ...extra,
  };
  // Legacy JWT-based service_role keys require Authorization: Bearer;
  // Modern sb_secret_* keys are NOT JWTs and must ONLY be sent in `apikey`.
  if (key.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

export async function sbRequest<T = unknown>(
  pathAndQuery: string,
  init: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: unknown;
    prefer?: string;
  } = {}
): Promise<SupabaseQueryResult<T>> {
  const { url, key, configured } = getConfig();
  if (!configured) {
    return { ok: false, status: 503, data: null, error: "supabase_not_configured" };
  }

  const endpoint = `${url}/rest/v1/${pathAndQuery.replace(/^\/+/, "")}`;
  const extraHeaders: Record<string, string> = {};
  if (init.prefer) extraHeaders.Prefer = init.prefer;

  try {
    const res = await fetch(endpoint, {
      method: init.method || "GET",
      headers: buildHeaders(key, extraHeaders),
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      cache: "no-store",
    });

    const text = await res.text();
    let parsed: unknown = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = text;
      }
    }

    if (!res.ok) {
      const errMsg =
        typeof parsed === "object" && parsed && "message" in parsed
          ? String((parsed as { message?: unknown }).message || res.statusText)
          : `HTTP ${res.status}`;
      return { ok: false, status: res.status, data: null, error: errMsg };
    }

    return { ok: true, status: res.status, data: parsed as T };
  } catch (err) {
    return {
      ok: false,
      status: 500,
      data: null,
      error: err instanceof Error ? err.message : "supabase_fetch_error",
    };
  }
}

export async function sbSelect<T = Record<string, unknown>>(
  tableOrView: string,
  query = ""
): Promise<SupabaseQueryResult<T[]>> {
  const qs = query ? `?${query.replace(/^\?/, "")}` : "";
  return sbRequest<T[]>(`${tableOrView}${qs}`, { method: "GET" });
}

export async function sbInsert<T = Record<string, unknown>>(
  table: string,
  rows: Record<string, unknown> | Record<string, unknown>[],
  opts: { upsert?: boolean; onConflict?: string } = {}
): Promise<SupabaseQueryResult<T[]>> {
  const qs = opts.onConflict ? `?on_conflict=${encodeURIComponent(opts.onConflict)}` : "";
  const prefer = opts.upsert
    ? "return=representation,resolution=merge-duplicates"
    : "return=representation";
  return sbRequest<T[]>(`${table}${qs}`, { method: "POST", body: rows, prefer });
}

export async function sbPatch<T = Record<string, unknown>>(
  table: string,
  filterQuery: string,
  updates: Record<string, unknown>
): Promise<SupabaseQueryResult<T[]>> {
  const qs = `?${filterQuery.replace(/^\?/, "")}`;
  return sbRequest<T[]>(`${table}${qs}`, {
    method: "PATCH",
    body: updates,
    prefer: "return=representation",
  });
}
