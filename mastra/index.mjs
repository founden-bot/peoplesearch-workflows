/**
 * PeopleSearch.im tools for Mastra AI agents (mastra.ai) running on Claude, Gemini, Perplexity, or OpenAI.
 *
 * Works two ways:
 *   1. Native Mastra tools via `createPeopleSearchMastraTools()` (compatible with Mastra's createTool / Agent.tools).
 *   2. Hosted MCP via `@mastra/mcp` `MCPClient` pointing at `https://peoplesearch.im/api/mcp`.
 *
 * Zero external runtime dependencies: uses native fetch and identifies calls with `User-Agent: peoplesearch-mastra`.
 * Never throws on 401/402/miss responses so an autonomous agent can explain the answer cleanly.
 */

export const MASTRA_USER_AGENT = "peoplesearch-mastra";
export const DEFAULT_BASE_URL = "https://peoplesearch.im";

function resolveKey(apiKey) {
  return (apiKey ?? process.env.PEOPLESEARCH_API_KEY ?? "").trim();
}

async function callApi(path, body, { apiKey, baseUrl = DEFAULT_BASE_URL, fetchImpl = globalThis.fetch } = {}) {
  const key = resolveKey(apiKey);
  if (!key) {
    return {
      ok: false,
      error: "missing_api_key",
      message: "Set PEOPLESEARCH_API_KEY or pass apiKey. Get a free key (10 credits) at https://peoplesearch.im/developers.",
    };
  }
  const res = await fetchImpl(`${baseUrl.replace(/\/$/, "")}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "User-Agent": MASTRA_USER_AGENT,
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 402) {
    return {
      ok: false,
      error: "out_of_credits",
      refillUrl: data.topUpUrl || "https://peoplesearch.im/pricing",
      message: `Out of PeopleSearch.im credits. Top up at ${data.topUpUrl || "https://peoplesearch.im/pricing"}.`,
    };
  }
  if (!res.ok) {
    return {
      ok: false,
      error: data.error || `http_${res.status}`,
      message: data.message || `PeopleSearch.im returned HTTP ${res.status}.`,
    };
  }
  return { ok: true, data };
}

/**
 * Ready-made `@mastra/mcp` MCPClient configuration object for connecting Mastra agents
 * to the hosted PeopleSearch.im Streamable HTTP MCP server.
 */
export function peopleSearchMastraMcpConfig(options = {}) {
  const key = resolveKey(options.apiKey);
  const url = `${(options.baseUrl || DEFAULT_BASE_URL).replace(/\/$/, "")}/api/mcp`;
  return {
    servers: {
      peoplesearch: {
        url: new URL(url),
        ...(key
          ? {
              requestInit: {
                headers: {
                  Authorization: `Bearer ${key}`,
                  "User-Agent": MASTRA_USER_AGENT,
                },
              },
            }
          : {}),
      },
    },
  };
}

/**
 * Returns six Mastra-compatible tool definitions (id, description, execute) for
 * people search, 25-domain batch enrichment, hiring manager discovery, and live email verification.
 */
export function createPeopleSearchMastraTools(options = {}) {
  return {
    searchPeople: {
      id: "peoplesearch-search-people",
      description:
        "Search B2B professionals in plain English (role, company, location, seniority). Free preview; returns masked matches and total count.",
      execute: async ({ context }) => {
        const query = String(context?.query || "").trim();
        const limit = Math.min(25, Math.max(1, Number(context?.limit) || 10));
        if (!query) return { ok: false, error: "missing_query", message: "Provide a plain-English search query." };
        const res = await callApi("/api/v1/search", { entity: "people", query, limit }, options);
        if (!res.ok) return res;
        return {
          ok: true,
          total: res.data.total ?? 0,
          results: (res.data.results || []).map((r) => ({
            key: r.key,
            maskedName: r.maskedName,
            title: r.title,
            industry: r.industry,
            companySize: r.companySize,
            location: r.location,
          })),
        };
      },
    },

    findPeopleAtCompanies: {
      id: "peoplesearch-find-people-at-companies",
      description:
        "Find the same target role across up to 25 company domains in a single call, with optional live-verified work emails (0 credits for empty companies, automatic 1-credit refund on email misses).",
      execute: async ({ context }) => {
        const companies = Array.isArray(context?.companies)
          ? context.companies.map((c) => String(c || "").trim()).filter(Boolean).slice(0, 25)
          : [];
        const who = String(context?.who || "VP of Sales or Head of Talent").trim();
        const perCompany = Math.min(10, Math.max(1, Number(context?.perCompany) || 2));
        const withEmail = context?.withEmail !== false;
        if (companies.length === 0) {
          return { ok: false, error: "missing_companies", message: "Provide 1 to 25 company domains or names." };
        }
        const res = await callApi("/api/v1/companies/people", { companies, who, perCompany, withEmail }, options);
        if (!res.ok) return res;
        return {
          ok: true,
          results: res.data.results || [],
          left: res.data.left || [],
          stopped: res.data.stopped || null,
        };
      },
    },

    findHiringManager: {
      id: "peoplesearch-find-hiring-manager",
      description:
        "Find the likely hiring manager for an open role from a job posting URL or role + company name (free preview).",
      execute: async ({ context }) => {
        const payload = {};
        if (context?.url) payload.url = String(context.url).trim();
        if (context?.role) payload.role = String(context.role).trim();
        if (context?.company) payload.company = String(context.company).trim();
        if (!payload.url && !(payload.role && payload.company)) {
          return { ok: false, error: "missing_inputs", message: "Provide url, or both role and company." };
        }
        const res = await callApi("/api/v1/hiring-manager", payload, options);
        if (!res.ok) return res;
        return { ok: true, ...res.data };
      },
    },

    findWorkEmail: {
      id: "peoplesearch-find-work-email",
      description:
        "Find and live-verify a person's work email from their first name, last name, and company or domain. Costs 2 credits per email found (refunded if none is found).",
      execute: async ({ context }) => {
        const firstname = String(context?.firstname || "").trim();
        const lastname = String(context?.lastname || "").trim();
        const domainOrCompany = String(context?.domainOrCompany || "").trim();
        if (!firstname || !lastname || !domainOrCompany) {
          return { ok: false, error: "missing_inputs", message: "Provide firstname, lastname, and domainOrCompany." };
        }
        const res = await callApi(
          "/api/v1/tools",
          { tool: "work-email-finder", input: { firstname, lastname, domainOrCompany } },
          options,
        );
        if (!res.ok) return res;
        const p = res.data.result?.profile || {};
        return {
          ok: true,
          found: Boolean(res.data.result?.found),
          miss: res.data.result?.miss || null,
          email: p.email || null,
          emailCertainty: p.emailCertainty || null,
          linkedinUrl: p.linkedinUrl || null,
          balance: res.data.balance ?? null,
        };
      },
    },

    verifyEmail: {
      id: "peoplesearch-verify-email",
      description:
        "Verify whether an email address is deliverable via live mail-server checks. Costs 1 credit.",
      execute: async ({ context }) => {
        const email = String(context?.email || "").trim();
        if (!email) return { ok: false, error: "missing_email", message: "Provide an email address." };
        const res = await callApi("/api/v1/tools", { tool: "email-verifier", input: { email } }, options);
        if (!res.ok) return res;
        const status = String(res.data.result?.status || res.data.result?.detail || "").toLowerCase();
        return {
          ok: true,
          found: Boolean(res.data.result?.found),
          status,
          deliverable: Boolean(res.data.result?.found) && (status.includes("deliverable") || status === "ok" || status === "valid"),
          balance: res.data.balance ?? null,
        };
      },
    },

    findCompanyDecisionMakers: {
      id: "peoplesearch-find-company-decision-makers",
      description:
        "Find decision makers at a target company domain with verified work emails (skips already-unlocked people via newOnly: true). Costs 1 credit per profile + 1 per verified email found.",
      execute: async ({ context }) => {
        const domain = String(context?.domain || "").trim().toLowerCase();
        const roles = String(context?.roles || "VP of Sales, Head of Sales, or Founder").trim();
        const count = Math.min(25, Math.max(1, Number(context?.count) || 3));
        if (!domain) return { ok: false, error: "missing_domain", message: "Provide a company domain such as stripe.com." };
        const res = await callApi(
          "/api/v1/deliver",
          {
            query: `${roles} at ${domain}`,
            filters: { company_domains: [domain] },
            count,
            withEmail: true,
            newOnly: true,
          },
          options,
        );
        if (!res.ok) return res;
        return {
          ok: true,
          balance: res.data.balance ?? null,
          profiles: (res.data.profiles || []).map((row) => ({
            id: row.id,
            name: row.profile?.name || null,
            title: row.profile?.title || null,
            company: row.profile?.company || null,
            email: row.profile?.email || null,
            emailStatus: row.profile?.emailStatus || null,
            linkedinUrl: row.profile?.linkedinUrl || null,
          })),
        };
      },
    },
  };
}
