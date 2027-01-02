"""
Zero-dependency Python 3.12 AWS Lambda handler for PeopleSearch.im.
Supports both direct EventBridge/SQS/Step Functions invocation and Amazon Bedrock Agent Action Groups.
Billed via your linked AWS Marketplace subscription ($0.04/credit) or Stripe credit balance.
"""

import json
import os
import urllib.error
import urllib.request

API_BASE = os.environ.get("PEOPLESEARCH_API_BASE", "https://peoplesearch.im")
API_KEY_ENV = "PEOPLESEARCH_API_KEY"


def _call_peoplesearch(path: str, payload: dict) -> dict:
    api_key = os.environ.get(API_KEY_ENV, "").strip()
    if not api_key:
        raise RuntimeError(f"Missing {API_KEY_ENV} environment variable")
    req = urllib.request.Request(
        f"{API_BASE}{path}",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "User-Agent": "peoplesearch-aws-lambda/1.0",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        return {"ok": False, "status": exc.code, "error": body[:500]}


def _extract_bedrock_body(event: dict) -> dict:
    props = (
        event.get("requestBody", {})
        .get("content", {})
        .get("application/json", {})
        .get("properties", [])
    )
    out = {}
    for prop in props:
        name = prop.get("name")
        val = prop.get("value")
        ptype = prop.get("type")
        if not name:
            continue
        if ptype == "boolean":
            out[name] = str(val).lower() == "true"
        elif ptype == "integer":
            out[name] = int(val)
        elif ptype == "array" and isinstance(val, str):
            try:
                out[name] = json.loads(val)
            except json.JSONDecodeError:
                out[name] = [x.strip() for x in val.split(",") if x.strip()]
        else:
            out[name] = val
    return out


def lambda_handler(event: dict, context) -> dict:
    # Amazon Bedrock Agent Action Group invocation
    if "actionGroup" in event and "apiPath" in event:
        api_path = event["apiPath"]
        body = _extract_bedrock_body(event)
        if api_path == "/search":
            result = _call_peoplesearch("/api/v1/search", body)
        elif api_path == "/companies/people":
            body.setdefault("withEmail", True)
            body.setdefault("newOnly", True)
            body.setdefault("maxCredits", 20)
            result = _call_peoplesearch("/api/v1/companies/people", body)
        elif api_path == "/work-email":
            result = _call_peoplesearch("/api/v1/tools/work-email-finder", body)
        else:
            result = {"ok": False, "error": f"Unsupported apiPath: {api_path}"}

        return {
            "messageVersion": "1.0",
            "response": {
                "actionGroup": event["actionGroup"],
                "apiPath": api_path,
                "httpMethod": event.get("httpMethod", "POST"),
                "httpStatusCode": 200 if result.get("ok") else 400,
                "responseBody": {
                    "application/json": {"body": json.dumps(result)}
                },
            },
        }

    # Direct EventBridge / Step Functions / SQS invocation
    mode = event.get("mode", "companies_people")
    if mode == "search":
        return _call_peoplesearch("/api/v1/search", {
            "query": event["query"],
            "limit": int(event.get("limit", 10)),
            "count_only": bool(event.get("count_only", False)),
        })
    if mode == "deliver":
        return _call_peoplesearch("/api/v1/deliver", {
            "query": event["query"],
            "count": int(event.get("count", 10)),
            "withEmail": bool(event.get("withEmail", True)),
            "newOnly": bool(event.get("newOnly", True)),
            "maxCredits": int(event.get("maxCredits", 20)),
        })
    return _call_peoplesearch("/api/v1/companies/people", {
        "companies": event.get("companies", []),
        "who": event.get("who", "VP of Sales or Head of Talent"),
        "perCompany": int(event.get("perCompany", 2)),
        "withEmail": bool(event.get("withEmail", True)),
        "newOnly": bool(event.get("newOnly", True)),
        "maxCredits": int(event.get("maxCredits", 20)),
    })
