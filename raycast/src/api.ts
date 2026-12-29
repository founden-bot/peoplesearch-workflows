/**
 * PeopleSearch.im API client for Raycast.
 * Pure TypeScript + standard fetch (tested directly with node --test).
 */

export const RAYCAST_USER_AGENT = "peoplesearch-raycast";
export const API_BASE = "https://peoplesearch.im";

export interface SearchPreview {
  key: string;
  token?: string;
  maskedName: string;
  title?: string | null;
  industry?: string | null;
  companySize?: string | null;
  location?: string | null;
}

export interface RevealedProfile {
  id: string;
  name?: string | null;
  title?: string | null;
  company?: string | null;
  location?: string | null;
  linkedinUrl?: string | null;
  email?: string | null;
  emailStatus?: string | null;
}

export type ApiOutcome<T> =
  | { ok: true; data: T; balance?: number | null }
  | { ok: false; code: "unauthorized" | "out_of_credits" | "error"; message: string; refillUrl?: string };

async function postJson<T>(
  apiKey: string,
  path: string,
  body: Record<string, unknown>,
  fetchImpl: typeof fetch = globalThis.fetch,
): Promise<ApiOutcome<T>> {
  const key = (apiKey || "").trim();
  if (!key) {
    return {
      ok: false,
      code: "unauthorized",
      message: "Set your PeopleSearch.im API key in Extension Preferences.",
    };
  }
  const res = await fetchImpl(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "User-Agent": RAYCAST_USER_AGENT,
    },
    body: JSON.stringify(body),
  });
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (res.status === 401) {
    return {
      ok: false,
      code: "unauthorized",
      message: "Invalid PeopleSearch.im API key. Update it in Extension Preferences.",
    };
  }
  if (res.status === 402) {
    return {
      ok: false,
      code: "out_of_credits",
      message: "Out of credits. Top up from $5 (credits are valid for 12 months from purchase).",
      refillUrl: typeof json.topUpUrl === "string" ? json.topUpUrl : `${API_BASE}/pricing`,
    };
  }
  if (!res.ok) {
    return {
      ok: false,
      code: "error",
      message: typeof json.message === "string" ? json.message : `Request failed (HTTP ${res.status}).`,
    };
  }
  return {
    ok: true,
    data: json as unknown as T,
    balance: typeof json.balance === "number" ? json.balance : null,
  };
}

export async function searchPeople(
  apiKey: string,
  query: string,
  limit = 15,
  fetchImpl: typeof fetch = globalThis.fetch,
): Promise<ApiOutcome<{ total: number; results: SearchPreview[] }>> {
  const res = await postJson<{ total?: number; results?: SearchPreview[] }>(
    apiKey,
    "/api/v1/search",
    { entity: "people", query: query.trim(), limit },
    fetchImpl,
  );
  if (!res.ok) return res;
  return {
    ok: true,
    data: {
      total: Number(res.data.total || 0),
      results: Array.isArray(res.data.results) ? res.data.results : [],
    },
    balance: res.balance,
  };
}

export async function revealPerson(
  apiKey: string,
  token: string,
  withEmail = true,
  fetchImpl: typeof fetch = globalThis.fetch,
): Promise<ApiOutcome<RevealedProfile>> {
  const res = await postJson<{ id?: string; profile?: Omit<RevealedProfile, "id"> }>(
    apiKey,
    "/api/v1/reveal",
    { token, withEmail },
    fetchImpl,
  );
  if (!res.ok) return res;
  const p = res.data.profile || {};
  return {
    ok: true,
    data: { id: res.data.id || token, ...p },
    balance: res.balance,
  };
}

export async function findWorkEmail(
  apiKey: string,
  input: { firstname: string; lastname: string; domainOrCompany: string },
  fetchImpl: typeof fetch = globalThis.fetch,
): Promise<ApiOutcome<{ found: boolean; miss?: string; email?: string; certainty?: string; linkedinUrl?: string }>> {
  const res = await postJson<{
    result?: {
      found?: boolean;
      miss?: string;
      profile?: { email?: string; emailCertainty?: string; linkedinUrl?: string };
    };
  }>(apiKey, "/api/v1/tools", { tool: "work-email-finder", input }, fetchImpl);
  if (!res.ok) return res;
  const r = res.data.result || {};
  return {
    ok: true,
    data: {
      found: Boolean(r.found),
      miss: r.miss,
      email: r.profile?.email,
      certainty: r.profile?.emailCertainty,
      linkedinUrl: r.profile?.linkedinUrl,
    },
    balance: res.balance,
  };
}

export async function verifyEmail(
  apiKey: string,
  email: string,
  fetchImpl: typeof fetch = globalThis.fetch,
): Promise<ApiOutcome<{ found: boolean; deliverable: boolean; status: string }>> {
  const res = await postJson<{ result?: { found?: boolean; status?: string; detail?: string } }>(
    apiKey,
    "/api/v1/tools",
    { tool: "email-verifier", input: { email: email.trim() } },
    fetchImpl,
  );
  if (!res.ok) return res;
  const r = res.data.result || {};
  const status = String(r.status || r.detail || "unknown").toLowerCase();
  const deliverable = Boolean(r.found) && (status.includes("deliverable") || status === "ok" || status === "valid");
  return {
    ok: true,
    data: { found: Boolean(r.found), deliverable, status },
    balance: res.balance,
  };
}
