export const PEOPLESEARCH_MCP_URL = "https://peoplesearch.im/api/mcp";

export const CREWAI_TOOLS = [
  { name: "company_domain_intel", toolId: "company-intel", description: "All-in-one live company & domain intelligence: WHOIS age, website contacts, tech stack, MX/SPF/DMARC, open ATS jobs, and EU Impressum." },
  { name: "domain_whois_lookup", toolId: "domain-whois", description: "Live RDAP/WHOIS registrar, domain age in years, expiry countdown, nameservers, and DNSSEC status." },
  { name: "website_contact_scraper", toolId: "website-contacts", description: "Extract public emails (including Cloudflare-obfuscated), E.164 phones, LinkedIn, GitHub, X/Twitter, and team links." },
  { name: "website_tech_stack", toolId: "tech-stack", description: "Detect frameworks, CMS, ecommerce, CRM, analytics, CDNs, chat widgets, and payment processors live." },
  { name: "email_dns_security", toolId: "email-provider", description: "Audit MX mailbox host (Google Workspace, M365), security gateway, SPF authorized senders, and DMARC policy." },
  { name: "company_open_jobs", toolId: "company-jobs", description: "Discover live open job postings and ATS platform (Greenhouse, Lever, Ashby, Workable, Recruitee, SmartRecruiters)." },
  { name: "eu_impressum_lookup", toolId: "impressum-lookup", description: "Extract DACH/EU legal notice entity name, managing directors, commercial register, and VAT ID." },
  { name: "ssl_ct_subdomains", toolId: "ssl-ct-lookup", description: "Live TLS certificate issuer, expiry countdown, SANs, and Certificate Transparency (crt.sh) subdomains." },
  { name: "github_org_signals", toolId: "github-org-signals", description: "Public GitHub organization repos, verified status, primary languages, followers, and 30-day shipping velocity." },
  { name: "sec_edgar_filings", toolId: "sec-edgar-filings", description: "Official US SEC EDGAR Form D private funding notices and 10-K / S-1 / 8-K corporate filings." },
];

export async function runCrewAiTool(name, args = {}, { apiKey = process.env.PEOPLESEARCH_API_KEY, fetchImpl = globalThis.fetch } = {}) {
  const def = CREWAI_TOOLS.find((t) => t.name === name || t.toolId === name);
  if (!def) throw new Error(`Unknown CrewAI PeopleSearch tool: ${name}`);
  const domain = String(args.domain || args.company || args.org || "").trim();
  if (!domain) throw new Error("Missing required domain/company argument");
  const headers = { Accept: "application/json", "User-Agent": "peoplesearch-crewai/1.0.0" };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  const res = await fetchImpl(`https://peoplesearch.im/api/v1/tools/${def.toolId}?domain=${encodeURIComponent(domain)}`, { headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `HTTP ${res.status}`);
  return data;
}

export function generatePythonCrewAiTools() {
  return `import os, requests
from crewai.tools import tool

HEADERS = {"Authorization": f"Bearer {os.environ['PEOPLESEARCH_API_KEY']}"}

def _ps(tool_id: str, domain: str) -> dict:
    r = requests.get(f"https://peoplesearch.im/api/v1/tools/{tool_id}", params={"domain": domain}, headers=HEADERS, timeout=25)
    r.raise_for_status()
    return r.json()

@tool("company_domain_intel")
def company_domain_intel(domain: str) -> dict:
    """Live 24/7 company and domain intelligence: WHOIS, contacts, tech stack, DNS, ATS jobs, Impressum."""
    return _ps("company-intel", domain)

@tool("ssl_ct_subdomains")
def ssl_ct_subdomains(domain: str) -> dict:
    """Inspect live TLS certificate and Certificate Transparency subdomains."""
    return _ps("ssl-ct-lookup", domain)

@tool("github_org_signals")
def github_org_signals(org_or_domain: str) -> dict:
    """Read public GitHub org repos, primary languages, and 30d shipping velocity."""
    return _ps("github-org-signals", org_or_domain)

@tool("sec_edgar_filings")
def sec_edgar_filings(company: str) -> dict:
    """Search official US SEC EDGAR Form D funding notices and corporate filings."""
    return _ps("sec-edgar-filings", company)
`;
}
