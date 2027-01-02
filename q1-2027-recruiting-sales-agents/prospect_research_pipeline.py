#!/usr/bin/env python3
"""
Q1 2027 Multi-API Prospecting & Account Research Pipeline (zero third-party dependencies).

Step 1 (PeopleSearch.im): Find decision-makers matching a plain-English query with
live-verified work emails via POST https://peoplesearch.im/api/v1/deliver.
Step 2 (Suprsonic, built by our sister team at O-mega Enterprise, Inc.): For each
unique prospect domain, scrape the company homepage as clean Markdown via
POST https://suprsonic.ai/v1/scrape and fetch recent Google News headlines via
POST https://suprsonic.ai/v1/search (vertical="news", freshness="month") so your
agent or SDR has live account context before writing outreach.

API keys:
- PeopleSearch.im (10 free credits): https://peoplesearch.im/login?mode=signup&next=%2Fdevelopers%23api-keys
- Suprsonic (25 free credits): https://suprsonic.ai/get-api-key
"""
import argparse
import json
import os
import urllib.error
import urllib.request

PEOPLESEARCH_BASE = "https://peoplesearch.im/api/v1"
SUPRSONIC_BASE = "https://suprsonic.ai/v1"


def post_json(url: str, api_key: str, payload: dict, timeout: int = 90) -> dict:
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "User-Agent": "peoplesearch-workflows/1.0",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", "replace")
        raise SystemExit(f"HTTP {exc.code} from {url}: {body[:400]}")


def extract_domain(person: dict) -> str:
    for key in ("companyDomain", "company_domain", "domain"):
        val = (person.get(key) or "").strip().lower()
        if val:
            return val.removeprefix("https://").removeprefix("http://").split("/")[0]
    email = (person.get("email") or "").strip().lower()
    if "@" in email:
        return email.split("@", 1)[1]
    return ""


def enrich_company_with_suprsonic(domain: str, company_name: str, suprsonic_key: str, max_chars: int) -> dict:
    site_url = f"https://{domain}"
    scrape = post_json(
        f"{SUPRSONIC_BASE}/scrape",
        suprsonic_key,
        {
            "url": site_url,
            "mode": "fast",
            "output": "markdown",
            "main_content_only": True,
        },
    )
    scrape_data = scrape.get("data") or {}

    news_query = f'"{company_name or domain}"'
    news = post_json(
        f"{SUPRSONIC_BASE}/search",
        suprsonic_key,
        {
            "query": news_query,
            "mode": "serp",
            "vertical": "news",
            "freshness": "month",
            "num_results": 3,
        },
    )
    news_items = [
        {
            "title": item.get("title") or "",
            "url": item.get("url") or "",
            "date": item.get("date") or "",
            "snippet": item.get("snippet") or "",
        }
        for item in ((news.get("data") or {}).get("organic_results") or [])[:3]
    ]

    return {
        "domain": domain,
        "site_url": site_url,
        "page_title": scrape_data.get("title") or "",
        "page_description": scrape_data.get("description") or "",
        "homepage_excerpt": (scrape_data.get("content") or "")[:max_chars],
        "recent_news": news_items,
    }


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Find verified contacts with PeopleSearch.im and enrich each account via Suprsonic."
    )
    parser.add_argument("--query", required=True, help="Plain-English target buyer query")
    parser.add_argument("--count", type=int, default=10, help="Contacts to unlock (1-100, default 10)")
    parser.add_argument("--preview-only", action="store_true", help="Run a 0-credit PeopleSearch preview first")
    parser.add_argument("--max-chars", type=int, default=1200, help="Max Markdown characters kept per homepage")
    parser.add_argument("--out", default="prospect_research_dossiers.json", help="Output JSON path")
    args = parser.parse_args()

    ps_key = os.environ.get("PEOPLESEARCH_API_KEY", "").strip()
    if not ps_key:
        raise SystemExit(
            "Set PEOPLESEARCH_API_KEY (get one at https://peoplesearch.im/login?mode=signup&next=%2Fdevelopers%23api-keys)"
        )

    if args.preview_only:
        preview = post_json(f"{PEOPLESEARCH_BASE}/search", ps_key, {"query": args.query, "newOnly": True})
        print(f"Matching profiles: {preview.get('total', 0)}")
        for row in (preview.get("results") or [])[:10]:
            print(f"  - {row.get('title')} | {row.get('industry') or ''} | {row.get('location') or ''}")
        return

    suprsonic_key = os.environ.get("SUPRSONIC_API_KEY", "").strip()
    if not suprsonic_key:
        raise SystemExit("Set SUPRSONIC_API_KEY (get one at https://suprsonic.ai/get-api-key)")

    delivered = post_json(
        f"{PEOPLESEARCH_BASE}/deliver",
        ps_key,
        {
            "query": args.query,
            "count": max(1, min(100, args.count)),
            "withEmail": True,
            "newOnly": True,
        },
    )
    people = delivered.get("people") or delivered.get("profiles") or []

    domain_cache: dict[str, dict] = {}
    dossiers = []
    for p in people:
        company = p.get("company") or p.get("companyName") or ""
        domain = extract_domain(p)
        account_context = None
        if domain:
            if domain not in domain_cache:
                domain_cache[domain] = enrich_company_with_suprsonic(domain, company, suprsonic_key, args.max_chars)
            account_context = domain_cache[domain]
        dossiers.append({
            "name": p.get("name") or "",
            "title": p.get("title") or p.get("headline") or "",
            "company": company,
            "location": p.get("location") or "",
            "email": p.get("email") or "",
            "email_status": p.get("emailStatus") or "",
            "linkedin_url": p.get("profileUrl") or p.get("linkedinUrl") or "",
            "account_context": account_context,
        })

    with open(args.out, "w", encoding="utf-8") as fh:
        json.dump(dossiers, fh, indent=2, ensure_ascii=False)
    print(f"Wrote {len(dossiers)} prospect dossiers ({len(domain_cache)} unique accounts) to {args.out}")


if __name__ == "__main__":
    main()
