const DEFAULT_BASE_URL = "https://peoplesearch.im";

export class PeopleSearchError extends Error {
  constructor(message, { status, code, buyUrl, body } = {}) {
    super(message);
    this.name = "PeopleSearchError";
    this.status = status;
    this.code = code;
    this.buyUrl = buyUrl;
    this.body = body;
  }
}

export class RecruitingClient {
  constructor({ apiKey = process.env.PEOPLESEARCH_API_KEY, baseUrl = DEFAULT_BASE_URL, fetchImpl = fetch } = {}) {
    this.apiKey = apiKey || "";
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.fetchImpl = fetchImpl;
  }

  async request(path, { method = "GET", body, requireKey = true } = {}) {
    if (requireKey && !this.apiKey) {
      throw new PeopleSearchError(
        "Missing PEOPLESEARCH_API_KEY. Create a free key (10 free credits, packs from $5) at https://peoplesearch.im/developers#api-keys",
        { status: 401, code: "missing_api_key", buyUrl: "https://peoplesearch.im/pricing" },
      );
    }
    const headers = {
      Accept: "application/json",
      "User-Agent": "peoplesearch-recruiting/1.0.0",
    };
    if (this.apiKey) headers.Authorization = `Bearer ${this.apiKey}`;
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
      throw new PeopleSearchError(`${baseMsg}${suffix}`, {
        status: res.status,
        code: json?.code,
        buyUrl,
        body: json,
      });
    }
    return json;
  }

  /**
   * Pull live open roles from a company's ATS (Greenhouse, Lever, Ashby, Workday, SmartRecruiters).
   */
  async getCompanyJobs(domain) {
    const clean = String(domain || "").trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
    if (!clean) throw new Error("domain is required");
    return this.request(`/api/v1/company-jobs?domain=${encodeURIComponent(clean)}`);
  }

  /**
   * Identify the most likely hiring manager for a job posting or company + role.
   * Free preview; optionally reveal identity + live SMTP-verified work email (misses auto-refunded).
   */
  async findHiringManager({ company, role, url, reveal = false, withEmail = true } = {}) {
    if (!url && (!company || !role)) {
      throw new Error("Provide either url (ATS job posting URL) or both company and role");
    }
    const payload = {};
    if (url) payload.url = url;
    if (company) payload.company = company;
    if (role) payload.role = role;

    const preview = await this.request("/api/v1/hiring-manager", { method: "POST", body: payload });
    if (!reveal) return preview;

    const token = preview?.person?.token || preview?.hiringManager?.token || preview?.token;
    if (!token) return preview;

    const revealed = await this.request("/api/v1/reveal", {
      method: "POST",
      body: { token, withEmail },
    });
    return { preview, revealed };
  }

  /**
   * Source candidates or talent leaders in plain English with live SMTP-verified work emails.
   * Sets newOnly=true by default so repeated Q1 sourcing runs skip already-unlocked contacts.
   */
  async sourceCandidates({ query, count = 20, withEmail = true, newOnly = true, maxRoleMonths, roleRecencyMode } = {}) {
    if (!query) throw new Error("query is required");
    const payload = { query, count, withEmail, newOnly };
    if (maxRoleMonths !== undefined) payload.maxRoleMonths = maxRoleMonths;
    if (roleRecencyMode) payload.roleRecencyMode = roleRecencyMode;
    return this.request("/api/v1/deliver", { method: "POST", body: payload });
  }

  /**
   * Find hiring managers, recruiters, or target-role candidates across a list of company domains in one call.
   */
  async findPeopleAtCompanies({ companies, role, perCompany = 2, withEmail = true, newOnly = true } = {}) {
    if (!Array.isArray(companies) || companies.length === 0) {
      throw new Error("companies array is required");
    }
    if (!role) throw new Error("role is required");
    return this.request("/api/v1/companies/people", {
      method: "POST",
      body: { companies, role, perCompany, withEmail, newOnly },
    });
  }
}

export function extractPeople(response) {
  if (!response) return [];
  if (Array.isArray(response.people)) return response.people;
  if (Array.isArray(response.results)) return response.results;
  if (Array.isArray(response.companies)) {
    return response.companies.flatMap((c) =>
      (c.people || []).map((p) => ({ ...p, target_company: c.input || c.domain || c.name || "" })),
    );
  }
  if (response.revealed?.person) return [response.revealed.person];
  if (response.person) return [response.person];
  return [];
}

function csvCell(value) {
  const s = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

/**
 * Format sourced contacts as an ATS-ready CSV (Greenhouse, Lever, Ashby, Gem, HubSpot, Google Sheets).
 */
export function toAtsCsv(people, { verifiedOnly = false } = {}) {
  const rows = (people || []).filter((p) => {
    if (!verifiedOnly) return true;
    const email = p.email || p.workEmail || p.work_email || "";
    return Boolean(String(email).trim());
  });
  const headers = [
    "first_name",
    "last_name",
    "full_name",
    "title",
    "company",
    "work_email",
    "email_status",
    "linkedin_url",
    "location",
    "source",
  ];
  const lines = [headers.join(",")];
  for (const p of rows) {
    const fullName = p.name || p.fullName || [p.firstName || p.first_name, p.lastName || p.last_name].filter(Boolean).join(" ");
    const parts = fullName.trim().split(/\s+/);
    const first = p.firstName || p.first_name || parts[0] || "";
    const last = p.lastName || p.last_name || (parts.length > 1 ? parts.slice(1).join(" ") : "");
    const email = p.email || p.workEmail || p.work_email || "";
    const status = p.emailStatus || p.email_status || (email ? "verified" : "not_found");
    const values = [
      first,
      last,
      fullName,
      p.title || p.role || "",
      p.company || p.companyName || p.target_company || "",
      email,
      status,
      p.linkedinUrl || p.linkedin_url || p.linkedin || "",
      p.location || "",
      "PeopleSearch.im",
    ];
    lines.push(values.map(csvCell).join(","));
  }
  return `${lines.join("\n")}\n`;
}

export function parseCompanyList(csvText) {
  return String(csvText || "")
    .split(/\r?\n/)
    .map((line) => line.split(",")[0].trim().replace(/^"|"$/g, ""))
    .filter((line) => line && !/^(company|domain|website|url)$/i.test(line));
}
