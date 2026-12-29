#!/usr/bin/env python3
"""
Bulk enrich a CSV of company domains via PeopleSearch.im 24/7 Public-Data API.
1 credit per enriched domain (unreachable domains refunded automatically).
Get an API key (10 free credits) at https://peoplesearch.im/developers
Buy one-time credit packs from $5 (valid for 12 months) at https://peoplesearch.im/pricing

Usage:
  export PEOPLESEARCH_API_KEY="sk_sift_..."
  python enrich_domains.py domains.csv enriched.csv
"""
import csv, json, os, sys, urllib.parse, urllib.request

API_KEY = os.environ.get("PEOPLESEARCH_API_KEY", "").strip()
if not API_KEY:
    sys.exit("Set PEOPLESEARCH_API_KEY first (get one free at https://peoplesearch.im/developers).")

def fetch_intel(domain: str) -> dict:
    url = f"https://peoplesearch.im/api/v1/tools/company-intel?domain={urllib.parse.quote(domain)}"
    req = urllib.request.Request(url, headers={"Authorization": f"Bearer {API_KEY}", "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode("utf-8"))

def main():
    if len(sys.argv) < 3:
        sys.exit("Usage: python enrich_domains.py input.csv output.csv")
    in_path, out_path = sys.argv[1], sys.argv[2]
    with open(in_path, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    out_rows = []
    for row in rows:
        domain = (row.get("domain") or row.get("website") or "").strip()
        if not domain:
            continue
        try:
            data = fetch_intel(domain)
            rec = (data.get("result") or {}).get("record") or {}
            fields = {x["label"]: x["value"] for x in rec.get("fields") or []}
            out_rows.append({
                "domain": domain,
                "company_name": rec.get("title", ""),
                "registrar": fields.get("Registrar", ""),
                "domain_age": fields.get("Domain age", ""),
                "mail_provider": fields.get("Mail provider", ""),
                "dmarc": fields.get("DMARC", ""),
                "public_emails": fields.get("Public emails", ""),
                "phones": fields.get("Phones", ""),
                "tech_stack": fields.get("Tech stack", ""),
                "open_jobs": fields.get("Open jobs", ""),
                "linkedin": fields.get("LinkedIn", ""),
            })
        except Exception as exc:
            out_rows.append({"domain": domain, "company_name": f"ERROR: {exc}"})
    cols = ["domain", "company_name", "registrar", "domain_age", "mail_provider", "dmarc", "public_emails", "phones", "tech_stack", "open_jobs", "linkedin"]
    with open(out_path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=cols)
        w.writeheader()
        w.writerows(out_rows)
    print(f"Enriched {len(out_rows)} domains -> {out_path}")

if __name__ == "__main__":
    main()
