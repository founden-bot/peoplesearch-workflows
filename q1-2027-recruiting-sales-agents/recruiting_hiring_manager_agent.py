#!/usr/bin/env python3
"""
Q1 2027 Recruiting & Multi-Company Contact Enricher (zero third-party dependencies).
1. Preview who is hiring for a job posting URL or role + company (0 credits).
2. Or enrich up to 25 target domains per call via /api/v1/companies/people.
"""
import argparse, json, os, urllib.request, urllib.error

API_BASE = "https://peoplesearch.im/api/v1"


def post_json(path: str, api_key: str, payload: dict) -> dict:
    req = urllib.request.Request(
        f"{API_BASE}{path}",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "User-Agent": "peoplesearch-q1-agents/1.0",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=90) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        raise SystemExit(f"HTTP {exc.code}: {exc.read().decode('utf-8', 'replace')}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Find hiring managers or target contacts across a company list.")
    sub = parser.add_subparsers(dest="cmd", required=True)

    hm = sub.add_parser("hiring-manager", help="0-credit hiring manager preview for a job posting")
    hm.add_argument("--job", required=True, help="Job posting URL or 'Role at Company in City'")

    co = sub.add_parser("companies", help="Find matching contacts with verified emails across target domains")
    co.add_argument("--who", default="Head of Talent or VP of Engineering", help="Role to find at each company")
    co.add_argument("--per-company", type=int, default=2, help="Contacts per company (1-10)")
    co.add_argument("--domains", nargs="+", required=True, help="Target company domains (up to 25 per call)")

    args = parser.parse_args()
    api_key = os.environ.get("PEOPLESEARCH_API_KEY", "").strip()
    if not api_key:
        raise SystemExit("Set PEOPLESEARCH_API_KEY from https://peoplesearch.im/developers#api-keys")

    if args.cmd == "hiring-manager":
        print(json.dumps(post_json("/hiring-manager", api_key, {"job": args.job}), indent=2))
    else:
        print(json.dumps(post_json("/companies/people", api_key, {
            "companies": args.domains[:25],
            "who": args.who,
            "perCompany": max(1, min(10, args.per_company)),
            "withEmail": True,
        }), indent=2))


if __name__ == "__main__":
    main()
