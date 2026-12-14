export const PEOPLESEARCH_MCP_URL = "https://peoplesearch.im/api/mcp";

const TOOL_MAP = {
  peoplesearch_company_intel: "company-intel",
  peoplesearch_domain_whois: "domain-whois",
  peoplesearch_website_contacts: "website-contacts",
  peoplesearch_tech_stack: "tech-stack",
  peoplesearch_email_provider: "email-provider",
  peoplesearch_company_jobs: "company-jobs",
  peoplesearch_impressum_lookup: "impressum-lookup",
  peoplesearch_ssl_ct_lookup: "ssl-ct-lookup",
  peoplesearch_github_org_signals: "github-org-signals",
  peoplesearch_sec_edgar_filings: "sec-edgar-filings",
};

export const AUTOGEN_FUNCTION_SCHEMAS = Object.keys(TOOL_MAP).map((name) => ({
  type: "function",
  function: {
    name,
    description: `Live 24/7 zero-provider PeopleSearch.im lookup (${TOOL_MAP[name]}) on prepaid credits from $5.`,
    parameters: {
      type: "object",
      properties: { domain: { type: "string", description: "Company domain, GitHub org handle, or US company name" } },
      required: ["domain"],
    },
  },
}));

export async function executeAutoGenTool(name, args = {}, { apiKey = process.env.PEOPLESEARCH_API_KEY, fetchImpl = globalThis.fetch } = {}) {
  const toolId = TOOL_MAP[name];
  if (!toolId) throw new Error(`Unsupported AutoGen tool: ${name}`);
  const domain = String(args.domain || "").trim();
  if (!domain) throw new Error("Missing required parameter: domain");
  const headers = { Accept: "application/json", "User-Agent": "peoplesearch-autogen/1.0.0" };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  const res = await fetchImpl(`https://peoplesearch.im/api/v1/tools/${toolId}?domain=${encodeURIComponent(domain)}`, { headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `HTTP ${res.status}`);
  return data;
}
