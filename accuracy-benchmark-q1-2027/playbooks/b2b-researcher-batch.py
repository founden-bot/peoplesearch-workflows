#!/usr/bin/env python3
"""
Zero-dependency Python 3.9+ batch B2B contact researcher for PeopleSearch.im.
Reads a newline-delimited list of company domains, calls POST /api/v1/companies/people
in batches of 25 domains, and writes verified work emails to CSV.

Usage:
    export PEOPLESEARCH_API_KEY="sk_sift_..."
    python3 b2b-researcher-batch.py domains.txt --who "VP Sales or Head of Growth" --per 2 > contacts.csv
"""
import argparse
import csv
import json
import os
import sys
import urllib.request

API_URL = "https://peoplesearch.im/api/v1/companies/people"


def fetch_batch(api_key: str, domains: list[str], who: str, per_company: int) -> dict:
    payload = json.dumps({
        "companies": domains,
        "who": who,
        "per_company": per_company,
        "with_email": True,
        "new_only": True,
    }).encode("utf-8")
    req = urllib.request.Request(
        API_URL,
        data=payload,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "User-Agent": "peoplesearch-accuracy-benchmark/2027.01",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main() -> None:
    parser = argparse.ArgumentParser(description="Batch B2B researcher using PeopleSearch.im")
    parser.add_argument("domains_file", help="Text file with one company domain per line")
    parser.add_argument("--who", default="Founder, CEO, or Head of Sales", help="Plain-English role description")
    parser.add_argument("--per", type=int, default=2, help="Max contacts per company (1-10)")
    args = parser.parse_args()

    api_key = os.environ.get("PEOPLESEARCH_API_KEY", "").strip()
    if not api_key:
        sys.exit("Set PEOPLESEARCH_API_KEY first (get one free with 10 credits at https://peoplesearch.im/developers)")

    with open(args.domains_file, "r", encoding="utf-8") as f:
        domains = [line.strip() for line in f if line.strip() and not line.strip().startswith("#")]

    writer = csv.writer(sys.stdout)
    writer.writerow(["company", "name", "title", "location", "email", "email_status", "profile_url"])

    for i in range(0, len(domains), 25):
        chunk = domains[i : i + 25]
        data = fetch_batch(api_key, chunk, args.who, args.per)
        for company_entry in data.get("companies", data.get("results", [])):
            comp = company_entry.get("company") or company_entry.get("input") or ""
            for person in company_entry.get("people", [company_entry] if "name" in company_entry else []):
                writer.writerow([
                    comp,
                    person.get("name", ""),
                    person.get("title") or person.get("headline") or "",
                    person.get("location", ""),
                    person.get("email", ""),
                    person.get("email_status", ""),
                    person.get("profile_url") or person.get("linkedin_url") or "",
                ])


if __name__ == "__main__":
    main()
