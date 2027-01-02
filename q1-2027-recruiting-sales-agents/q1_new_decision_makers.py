#!/usr/bin/env python3
"""
Q1 2027 Newly-Hired Decision-Makers Enricher (zero third-party dependencies).
Finds executives who started a new role in the last N months, skips contacts already
unlocked in your account (newOnly=true), and writes a verified-email CSV.
"""
import argparse, csv, json, os, urllib.request, urllib.error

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
        raise SystemExit(f"HTTP {exc.code} from {path}: {exc.read().decode('utf-8', 'replace')}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Export Q1 newly hired decision-makers with verified work emails.")
    parser.add_argument("--query", required=True, help="Plain-English target buyer description")
    parser.add_argument("--months", type=int, default=3, help="Max months in current role (1-24, default 3)")
    parser.add_argument("--count", type=int, default=20, help="Number of new contacts to unlock (default 20)")
    parser.add_argument("--preview-only", action="store_true", help="Run a 0-credit preview first")
    parser.add_argument("--out", default="q1_new_decision_makers.csv", help="Output CSV path")
    args = parser.parse_args()

    api_key = os.environ.get("PEOPLESEARCH_API_KEY", "").strip()
    if not api_key:
        raise SystemExit("Set PEOPLESEARCH_API_KEY from https://peoplesearch.im/developers#api-keys")

    if args.preview_only:
        preview = post_json("/search", api_key, {
            "query": args.query,
            "maxRoleMonths": max(1, min(24, args.months)),
            "roleRecencyMode": "new_hire",
            "newOnly": True,
        })
        print(f"Total matching newly-hired profiles: {preview.get('total', 0)}")
        for item in (preview.get("results") or [])[:10]:
            print(f"  - {item.get('title')} | {item.get('industry') or ''} | {item.get('location') or ''}")
        return

    res = post_json("/deliver", api_key, {
        "query": args.query,
        "count": max(1, min(100, args.count)),
        "maxRoleMonths": max(1, min(24, args.months)),
        "roleRecencyMode": "new_hire",
        "withEmail": True,
        "newOnly": True,
    })
    people = res.get("people") or res.get("profiles") or []
    with open(args.out, "w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=["name", "title", "company", "location", "email", "email_status", "linkedin_url"])
        writer.writeheader()
        for p in people:
            writer.writerow({
                "name": p.get("name") or "",
                "title": p.get("title") or p.get("headline") or "",
                "company": p.get("company") or p.get("companyName") or "",
                "location": p.get("location") or "",
                "email": p.get("email") or "",
                "email_status": p.get("emailStatus") or "",
                "linkedin_url": p.get("profileUrl") or p.get("linkedinUrl") or "",
            })
    print(f"Saved {len(people)} contacts to {args.out} (credits remaining: {res.get('balance')})")


if __name__ == "__main__":
    main()
