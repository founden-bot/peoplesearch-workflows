import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const DEFAULT_BASE_URL = "https://peoplesearch.im";
const HERE = dirname(fileURLToPath(import.meta.url));

export class ClayPeopleSearchError extends Error {
  constructor(message, { status, code, buyUrl, body } = {}) {
    super(message);
    this.name = "ClayPeopleSearchError";
    this.status = status;
    this.code = code;
    this.buyUrl = buyUrl;
    this.body = body;
  }
}

export function loadClayRecipes() {
  return JSON.parse(readFileSync(join(HERE, "templates", "clay-http-api-recipes.json"), "utf8"));
}

export class ClayWaterfallClient {
  constructor({ apiKey = process.env.PEOPLESEARCH_API_KEY, baseUrl = DEFAULT_BASE_URL, fetchImpl = fetch } = {}) {
    this.apiKey = apiKey || "";
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.fetchImpl = fetchImpl;
  }

  async request(path, { method = "POST", body } = {}) {
    if (!this.apiKey) {
      throw new ClayPeopleSearchError(
        "Missing PEOPLESEARCH_API_KEY. Create a free key (10 free credits, packs from $5) at https://peoplesearch.im/developers#api-keys",
        { status: 401, code: "missing_api_key", buyUrl: "https://peoplesearch.im/pricing" },
      );
    }
    const headers = {
      Accept: "application/json",
      Authorization: `Bearer ${this.apiKey}`,
      "User-Agent": "clay-peoplesearch/1.0.0",
    };
    if (body !== undefined) headers["Content-Type"] = "application/json";

    const res = await this.fetchImpl(`${this.baseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = { raw: text };
    }

    if (!res.ok) {
      const buyUrl = json?.buyUrl || json?.buy_url || (res.status === 402 ? `${this.baseUrl}/pricing` : undefined);
      const baseMsg = json?.error || json?.message || `HTTP ${res.status} from ${path}`;
      const suffix = buyUrl ? ` Top up credits at: ${buyUrl}` : "";
      throw new ClayPeopleSearchError(`${baseMsg}${suffix}`, {
        status: res.status,
        code: json?.code,
        buyUrl,
        body: json,
      });
    }
    return json;
  }

  /**
   * Batch-find decision makers and live SMTP-verified work emails across target company domains.
   */
  async enrichCompanies({ companies, role, perCompany = 2, withEmail = true, newOnly = true } = {}) {
    if (!Array.isArray(companies) || companies.length === 0) throw new Error("companies array is required");
    if (!role) throw new Error("role is required");
    return this.request("/api/v1/companies/people", {
      method: "POST",
      body: { companies, role, perCompany, withEmail, newOnly },
    });
  }

  /**
   * Run work-email waterfall enrichment in 25-row batches (misses auto-refunded).
   */
  async enrichWorkEmails(rows, { batchSize = 25 } = {}) {
    if (!Array.isArray(rows) || rows.length === 0) return [];
    const results = [];
    for (let i = 0; i < rows.length; i += batchSize) {
      const chunk = rows.slice(i, i + batchSize);
      const res = await this.request("/api/v1/emails", {
        method: "POST",
        body: { people: chunk },
      });
      const list = Array.isArray(res?.results) ? res.results : Array.isArray(res?.people) ? res.people : [];
      results.push(...list);
    }
    return results;
  }

  /**
   * Find newly hired decision makers (e.g. first 6 months in role) for Q1 outbound campaigns.
   */
  async findNewDecisionMakers({ query, count = 25, maxRoleMonths = 6, withEmail = true, newOnly = true } = {}) {
    if (!query) throw new Error("query is required");
    return this.request("/api/v1/deliver", {
      method: "POST",
      body: {
        query,
        count,
        maxRoleMonths,
        roleRecencyMode: "new_hire",
        withEmail,
        newOnly,
      },
    });
  }
}

export function extractContacts(response) {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.people)) return response.people;
  if (Array.isArray(response.results)) return response.results;
  if (Array.isArray(response.companies)) {
    return response.companies.flatMap((c) =>
      (c.people || []).map((p) => ({
        ...p,
        company_domain: p.companyDomain || p.company_domain || c.domain || c.input || "",
        company: p.company || p.companyName || c.name || c.input || "",
      })),
    );
  }
  return [];
}

function csvCell(value) {
  const s = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function splitName(person) {
  const full = person.name || person.fullName || [person.firstName || person.first_name, person.lastName || person.last_name].filter(Boolean).join(" ");
  const parts = String(full || "").trim().split(/\s+/).filter(Boolean);
  return {
    full,
    first: person.firstName || person.first_name || parts[0] || "",
    last: person.lastName || person.last_name || (parts.length > 1 ? parts.slice(1).join(" ") : ""),
  };
}

/**
 * Export contacts into exact column schemas for Instantly, Smartlead, Lemlist, HubSpot, or Clay.
 * Defaults to verifiedOnly=true so bounced/unfound rows never pollute outbound campaigns.
 */
export function formatOutboundCsv(contacts, { format = "clay", verifiedOnly = true } = {}) {
  const cleanFormat = String(format || "clay").toLowerCase();
  const rows = (contacts || []).filter((c) => {
    const email = c.email || c.workEmail || c.work_email || "";
    return verifiedOnly ? Boolean(String(email).trim()) : true;
  });

  const schemas = {
    instantly: {
      headers: ["email", "first_name", "last_name", "company_name", "job_title", "linkedin_url", "website"],
      map: (c, n, email) => [email, n.first, n.last, c.company || "", c.title || "", c.linkedinUrl || c.linkedin_url || "", c.company_domain || ""],
    },
    smartlead: {
      headers: ["email", "first_name", "last_name", "company_name", "title", "linkedin_profile", "website"],
      map: (c, n, email) => [email, n.first, n.last, c.company || "", c.title || "", c.linkedinUrl || c.linkedin_url || "", c.company_domain || ""],
    },
    lemlist: {
      headers: ["email", "firstName", "lastName", "companyName", "jobTitle", "linkedinUrl", "companyDomain"],
      map: (c, n, email) => [email, n.first, n.last, c.company || "", c.title || "", c.linkedinUrl || c.linkedin_url || "", c.company_domain || ""],
    },
    clay: {
      headers: ["full_name", "first_name", "last_name", "title", "company", "company_domain", "work_email", "linkedin_url", "source"],
      map: (c, n, email) => [n.full, n.first, n.last, c.title || "", c.company || "", c.company_domain || "", email, c.linkedinUrl || c.linkedin_url || "", "PeopleSearch.im"],
    },
  };

  const schema = schemas[cleanFormat] || schemas.clay;
  const lines = [schema.headers.join(",")];
  for (const c of rows) {
    const n = splitName(c);
    const email = c.email || c.workEmail || c.work_email || "";
    lines.push(schema.map(c, n, email).map(csvCell).join(","));
  }
  return `${lines.join("\n")}\n`;
}

export function parseSimpleCsv(csvText) {
  const rawLines = String(csvText || "").split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (rawLines.length === 0) return [];
  const splitRow = (line) => line.split(",").map((cell) => cell.trim().replace(/^"|"$/g, ""));
  const headers = splitRow(rawLines[0]).map((h) => h.toLowerCase());
  const looksLikeHeader = headers.some((h) => /^(domain|company|website|name|first_name|last_name|full_name|email)$/.test(h));
  const dataLines = looksLikeHeader ? rawLines.slice(1) : rawLines;
  return dataLines.map((line) => {
    const cols = splitRow(line);
    if (!looksLikeHeader) return { domain: cols[0] || "", name: cols[0] || "", company: cols[1] || "" };
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cols[idx] || "";
    });
    return obj;
  });
}
