import os, requests
from crewai.tools import tool

HEADERS = {"Authorization": f"Bearer {os.environ['PEOPLESEARCH_API_KEY']}"}

def _call(tool_id: str, domain: str) -> dict:
    r = requests.get(f"https://peoplesearch.im/api/v1/tools/{tool_id}", params={"domain": domain}, headers=HEADERS, timeout=25)
    r.raise_for_status()
    return r.json()

@tool("company_domain_intel")
def company_domain_intel(domain: str) -> dict:
    """All-in-one live company intelligence: WHOIS age, website contacts, tech stack, DNS/DMARC, open ATS jobs."""
    return _call("company-intel", domain)

@tool("ssl_ct_subdomains")
def ssl_ct_subdomains(domain: str) -> dict:
    """Live TLS certificate validity, issuer, expiry, and Certificate Transparency subdomains."""
    return _call("ssl-ct-lookup", domain)

@tool("github_org_signals")
def github_org_signals(org_or_domain: str) -> dict:
    """Public GitHub org repo count, languages, verified status, and 30d shipping velocity."""
    return _call("github-org-signals", org_or_domain)

@tool("sec_edgar_filings")
def sec_edgar_filings(company: str) -> dict:
    """Official US SEC EDGAR Form D private funding notices and corporate filings."""
    return _call("sec-edgar-filings", company)
