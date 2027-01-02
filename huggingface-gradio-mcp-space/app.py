"""PeopleSearch.im Hugging Face Space + native Gradio MCP Server.

Provides:
1. Keyless live B2B people search preview via POST https://peoplesearch.im/api/v1/search
2. Bring-your-own-key verified work email delivery via POST https://peoplesearch.im/api/v1/deliver
3. Bring-your-own-key hiring manager lookup via POST https://peoplesearch.im/api/v1/hiring-manager
4. Live credit pack pricing via GET https://peoplesearch.im/api/v1/packs

Exposed both as an interactive Gradio web UI and as a native MCP server (mcp_server=True).
"""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

import gradio as gr

BASE_URL = os.environ.get("PEOPLESEARCH_BASE_URL", "https://peoplesearch.im").rstrip("/")
USER_AGENT = "peoplesearch-hf-space/1.0.0"
DEFAULT_TIMEOUT = 45


def api_request(
    method: str,
    path: str,
    payload: dict[str, Any] | None = None,
    api_key: str = "",
    timeout: int = DEFAULT_TIMEOUT,
) -> tuple[int, dict[str, Any]]:
    """Call the PeopleSearch.im public REST API and return (status_code, json_dict)."""
    url = f"{BASE_URL}{path}"
    headers = {
        "Accept": "application/json",
        "User-Agent": USER_AGENT,
    }
    key = (api_key or "").strip()
    if key:
        headers["Authorization"] = f"Bearer {key}"

    data: bytes | None = None
    if payload is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(payload).encode("utf-8")

    req = urllib.request.Request(url, data=data, headers=headers, method=method.upper())
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8", "replace")
            parsed = json.loads(raw) if raw.strip() else {}
            return resp.status, parsed if isinstance(parsed, dict) else {"data": parsed}
    except urllib.error.HTTPError as err:
        raw = err.read().decode("utf-8", "replace")
        try:
            parsed = json.loads(raw) if raw.strip() else {}
            if not isinstance(parsed, dict):
                parsed = {"message": raw[:500]}
        except json.JSONDecodeError:
            parsed = {"message": raw[:500] or f"HTTP {err.code}"}
        return err.code, parsed
    except Exception as exc:
        return 0, {"ok": False, "error": "network_error", "message": str(exc)}


def build_unlock_url(query: str) -> str:
    """Build a direct PeopleSearch.im signup/search URL carrying the visitor's query."""
    cleaned = (query or "").strip()
    if not cleaned:
        return f"{BASE_URL}/login?mode=signup&next=/app"
    return f"{BASE_URL}/login?q={urllib.parse.quote(cleaned)}"


def format_search_markdown(query: str, status: int, data: dict[str, Any]) -> str:
    """Format POST /api/v1/search response into clean Markdown with direct unlock links."""
    unlock_url = build_unlock_url(query)
    if status == 401:
        return (
            "### Invalid API Key (HTTP 401)\n\n"
            "Check your `sk_sift_...` key or leave the API key blank to run a free keyless preview.\n\n"
            f"- [Get a free API key (5 verified emails free)]({BASE_URL}/login?mode=signup&next=/developers#api-keys)"
        )
    if status == 402:
        msg = data.get("message") or "Insufficient credits to continue searching."
        return (
            f"### Credits Needed (HTTP 402)\n\n{msg}\n\n"
            f"- [Buy a credit pack from $5 (100 credits, no subscription)]({BASE_URL}/pricing)"
        )
    if status == 429:
        msg = data.get("message") or "Daily keyless preview allowance reached for this client."
        return (
            f"### Free Preview Limit Reached (HTTP 429)\n\n{msg}\n\n"
            f"- [Continue this exact search on PeopleSearch.im (5 free verified emails, no card)]({unlock_url})\n"
            f"- [See pay-as-you-go packs from $5]({BASE_URL}/pricing)"
        )
    if status < 200 or status >= 300 or not data.get("ok"):
        msg = data.get("message") or data.get("error") or f"Request returned HTTP {status}."
        return f"### Search Error\n\n{msg}"

    total = data.get("total", 0)
    summary = data.get("summary") or ""
    results = data.get("results") or []

    lines = [
        f"### {total:,} matching people found" if isinstance(total, int) else f"### {total} matching people found",
    ]
    if summary:
        lines.append(f"\n{summary}")

    if not results:
        lines.append("\nNo masked preview rows returned for this query. Try broadening the role or location.")
    else:
        lines.append("\n| Preview Name | Title | Location | Industry | Email Chance |")
        lines.append("| --- | --- | --- | --- | --- |")
        for row in results[:10]:
            name = str(row.get("name") or row.get("maskedName") or "Masked profile").replace("|", "/")
            title = str(row.get("title") or "").replace("|", "/")
            loc = str(row.get("location") or "").replace("|", "/")
            ind = str(row.get("industry") or "").replace("|", "/")
            chance = str(row.get("emailChance") or "available").replace("|", "/")
            lines.append(f"| {name} | {title} | {loc} | {ind} | {chance} |")

    lines.append(
        "\n---\n"
        f"**Next step:** [Unlock full profiles & verified work emails for this search]({unlock_url}) "
        "(new accounts get 10 free credits = up to 5 verified work emails, no card required; "
        f"[credit packs from $5]({BASE_URL}/pricing), automatic refund if no email is found)."
    )
    return "\n".join(lines)


def search_people_preview(query: str, limit: int = 5, api_key: str = "") -> str:
    """Search B2B professionals in plain English and return match counts and masked previews.

    Works with no API key (keyless preview) or with an optional PeopleSearch.im API key.

    Args:
        query: Plain-English description of the people to find, e.g. 'VP of Engineering at Stripe'.
        limit: Number of preview rows to request (1 to 10).
        api_key: Optional PeopleSearch.im Bearer API key (sk_sift_...). Leave blank for keyless preview.

    Returns:
        Markdown summary with total match count, preview table, and direct unlock link.
    """
    q = (query or "").strip()
    if not q:
        return "Enter a plain-English people search query, such as `VP of Engineering at Stripe`."
    clamped_limit = max(1, min(10, int(limit or 5)))
    status, data = api_request("POST", "/api/v1/search", {"query": q, "limit": clamped_limit}, api_key=api_key)
    return format_search_markdown(q, status, data)


def deliver_verified_contacts(
    query: str,
    count: int = 5,
    with_email: bool = True,
    new_only: bool = True,
    api_key: str = "",
) -> str:
    """Reveal full B2B profiles and live SMTP-verified work emails using your PeopleSearch.im API key.

    Args:
        query: Plain-English search query, e.g. 'Head of Talent at Linear'.
        count: Number of contacts to deliver (1 to 25).
        with_email: Whether to look up live SMTP-verified work emails (1 extra credit per email, refunded on miss).
        new_only: Skip contacts already unlocked on your account.
        api_key: Your PeopleSearch.im API key (sk_sift_...).

    Returns:
        Markdown table of delivered profiles, verified work emails, credits charged, and remaining balance.
    """
    q = (query or "").strip()
    key = (api_key or "").strip()
    if not q:
        return "Enter a search query first."
    if not key:
        return (
            "### API Key Required for Full Delivery\n\n"
            "Keyless mode supports previews only. Create a free account to get 10 free credits (up to 5 verified work emails):\n\n"
            f"- [Get your free API key]({BASE_URL}/login?mode=signup&next=/developers#api-keys)\n"
            f"- [See credit packs from $5]({BASE_URL}/pricing)"
        )
    clamped = max(1, min(25, int(count or 5)))
    payload = {
        "query": q,
        "count": clamped,
        "withEmail": bool(with_email),
        "newOnly": bool(new_only),
    }
    status, data = api_request("POST", "/api/v1/deliver", payload, api_key=key)
    if status == 402:
        msg = data.get("message") or "Insufficient credits."
        return (
            f"### Out of Credits (HTTP 402)\n\n{msg}\n\n"
            f"- [Top up with a credit pack from $5 (100 credits)]({BASE_URL}/pricing)"
        )
    if status < 200 or status >= 300 or not data.get("ok"):
        msg = data.get("message") or data.get("error") or f"HTTP {status}"
        return f"### Delivery Error\n\n{msg}"

    profiles = data.get("profiles") or []
    charged = data.get("charged", 0)
    balance = data.get("balance", "unknown")
    lines = [
        f"### Delivered {len(profiles)} contacts (charged: {charged} credits, balance: {balance})",
    ]
    if not profiles:
        note = data.get("message") or "No matching profiles were delivered (0 credits charged)."
        lines.append(f"\n{note}")
    else:
        lines.append("\n| Name | Title | Company | Work Email | Email Status |")
        lines.append("| --- | --- | --- | --- | --- |")
        for item in profiles:
            prof = item.get("profile") if isinstance(item, dict) else {}
            if not isinstance(prof, dict):
                prof = {}
            name = str(prof.get("name") or "").replace("|", "/")
            title = str(prof.get("title") or "").replace("|", "/")
            comp = str(prof.get("company") or "").replace("|", "/")
            email = str(prof.get("email") or "").replace("|", "/")
            estatus = str(prof.get("emailStatus") or "").replace("|", "/")
            lines.append(f"| {name} | {title} | {comp} | {email} | {estatus} |")
    return "\n".join(lines)


def find_hiring_manager(job: str, company: str = "", site: str = "", api_key: str = "") -> str:
    """Identify the likely hiring manager for an open job posting using your PeopleSearch.im API key.

    Free to identify (0 credits); revealing the profile and email uses standard PeopleSearch.im credits.

    Args:
        job: Job title or full job posting URL, e.g. 'Staff Security Engineer'.
        company: Employer name, e.g. 'Datadog'.
        site: Optional employer domain or website, e.g. 'datadoghq.com'.
        api_key: Your PeopleSearch.im API key (sk_sift_...).

    Returns:
        Markdown summary of the likely hiring manager and next steps.
    """
    j = (job or "").strip()
    key = (api_key or "").strip()
    if not j:
        return "Enter a job title or job posting URL."
    if not key:
        q = f"Hiring manager for {j} at {company}".strip() if company.strip() else f"Hiring manager for {j}"
        return (
            "### API Key Required\n\n"
            f"- [Run this lookup free in the web app (5 verified emails free)]({build_unlock_url(q)})\n"
            f"- [Get a free API key]({BASE_URL}/login?mode=signup&next=/developers#api-keys)"
        )
    payload: dict[str, Any] = {"job": j, "wait": 45}
    if company.strip():
        payload["company"] = company.strip()
    if site.strip():
        payload["site"] = site.strip()

    status, data = api_request("POST", "/api/v1/hiring-manager", payload, api_key=key, timeout=60)
    if status == 202:
        return "Lookup is still running on PeopleSearch.im (HTTP 202). Re-run the same call in a few seconds."
    if status < 200 or status >= 300 or not data.get("ok"):
        msg = data.get("message") or data.get("error") or f"HTTP {status}"
        return f"### Hiring Manager Lookup Error\n\n{msg}"

    hm_status = data.get("status", "unknown")
    person = data.get("person") or {}
    if hm_status != "found" or not isinstance(person, dict):
        msg = data.get("message") or f"Status: `{hm_status}`."
        return f"### Result ({hm_status})\n\n{msg}"

    lines = [
        "### Likely Hiring Manager Found (0 credits used for identification)",
        f"- **Preview:** {person.get('maskedName') or person.get('name') or 'Candidate'}",
        f"- **Title:** {person.get('title') or 'N/A'}",
        f"- **Location:** {person.get('location') or 'N/A'}",
        f"- **Confidence:** {person.get('confidence') or 'high'}",
        f"\nUnlock full profile + verified email on [PeopleSearch.im]({BASE_URL}/app) or call `POST /api/v1/reveal` with the returned token.",
    ]
    return "\n".join(lines)


def get_credit_packs() -> str:
    """Fetch current live PeopleSearch.im pay-as-you-go credit pack pricing.

    Returns:
        Markdown pricing table fetched live from GET https://peoplesearch.im/api/v1/packs.
    """
    status, data = api_request("GET", "/api/v1/packs")
    if status != 200 or not data.get("ok"):
        return f"See live pricing at [{BASE_URL}/pricing]({BASE_URL}/pricing)."

    packs = list(data.get("packs") or [])
    high_vol = data.get("highVolumePack")
    if isinstance(high_vol, dict):
        packs.append(high_vol)

    lines = [
        "### Live Pay-As-You-Go Credit Packs (No Seat Subscription)",
        "",
        "| Pack | Price (USD) | Credits | Per Credit | Valid |",
        "| --- | --- | --- | --- | --- |",
    ]
    months = data.get("validMonths", 12)
    for p in packs:
        lines.append(
            f"| {p.get('name', '')} | ${p.get('priceUsd', '')} | {p.get('credits', '')} | {p.get('perCredit', '')} | {months} months |"
        )
    lines.append(
        "\n- **1 credit** = full profile, **2 credits** = profile + live SMTP-verified work email (refunded if not found)."
    )
    lines.append(f"- [Start free with 10 credits (5 verified work emails)]({BASE_URL}/login?mode=signup&next=/app)")
    lines.append(f"- [Buy a pack on Stripe]({BASE_URL}/pricing)")
    return "\n".join(lines)


MCP_QUICKSTART_MD = f"""### Connect Directly via Remote MCP (Claude, Cursor, Windsurf, Gemini CLI, ChatGPT)

Add PeopleSearch.im's hosted Remote MCP server directly (OAuth 2.1 or API key):

```json
{{
  "mcpServers": {{
    "peoplesearch": {{
      "url": "{BASE_URL}/api/mcp"
    }}
  }}
}}
```

### Official SDKs & CLI

- **Python (PyPI):** `pip install peoplesearch`
- **TypeScript / Node (npm):** `npm install peoplesearch`
- **Go (`pkg.go.dev`):** `go get github.com/founden-bot/peoplesearch-go@v1.0.0`
- **Homebrew CLI (macOS / Linux):** `brew install founden-bot/tap/peoplesearch`
- **n8n Cloud Verified Node:** `n8n-nodes-peoplesearch`
- **Make.com Approved App & Templates:** [PeopleSearch.im for Make]({BASE_URL}/developers/make)

[Create free account (5 verified work emails free)]({BASE_URL}/login?mode=signup&next=/developers#api-keys) | [Pricing from $5]({BASE_URL}/pricing)
"""


def build_demo() -> gr.Blocks:
    with gr.Blocks(title="PeopleSearch.im: B2B Work Email Finder & MCP") as demo:
        gr.Markdown(
            "# PeopleSearch.im: B2B People Search, Work Email Finder & MCP\n"
            "Search professionals in plain English with zero API key required, or connect your own key for verified work emails and hiring manager lookups. "
            f"[Start free (5 verified emails, no card)]({BASE_URL}/login?mode=signup&next=/app) | "
            f"[Packs from $5]({BASE_URL}/pricing) | "
            f"[Remote MCP & API Docs]({BASE_URL}/developers)"
        )

        with gr.Tab("1. Live People Search (Zero Key)"):
            q_in = gr.Textbox(
                label="Who are you looking for?",
                placeholder="VP of Engineering at Stripe",
                value="VP of Engineering at Stripe",
            )
            with gr.Row():
                lim_in = gr.Slider(1, 10, value=5, step=1, label="Preview rows")
                key_opt = gr.Textbox(
                    label="Optional API Key (leave blank for free keyless preview)",
                    type="password",
                    placeholder="sk_sift_...",
                )
            search_btn = gr.Button("Search People", variant="primary")
            search_out = gr.Markdown()
            search_btn.click(
                fn=search_people_preview,
                inputs=[q_in, lim_in, key_opt],
                outputs=search_out,
                api_name="search_people_preview",
            )
            gr.Examples(
                examples=[
                    ["VP of Engineering at Stripe", 5],
                    ["Head of Sales at Linear", 5],
                    ["Recruiting lead at Anthropic", 5],
                    ["CISO at Cloudflare", 5],
                ],
                inputs=[q_in, lim_in],
            )

        with gr.Tab("2. Verified Work Emails (API Key)"):
            del_q = gr.Textbox(label="Plain-English query", placeholder="Head of Talent at Linear")
            with gr.Row():
                del_count = gr.Slider(1, 25, value=5, step=1, label="Contacts to deliver")
                del_email = gr.Checkbox(value=True, label="Find verified work emails (+1 credit, refunded on miss)")
                del_new = gr.Checkbox(value=True, label="Only new people (skip already owned)")
            del_key = gr.Textbox(label="PeopleSearch.im API Key", type="password", placeholder="sk_sift_...")
            del_btn = gr.Button("Deliver Verified Contacts", variant="primary")
            del_out = gr.Markdown()
            del_btn.click(
                fn=deliver_verified_contacts,
                inputs=[del_q, del_count, del_email, del_new, del_key],
                outputs=del_out,
                api_name="deliver_verified_contacts",
            )

        with gr.Tab("3. Hiring Manager Finder (API Key)"):
            hm_job = gr.Textbox(label="Job title or posting URL", placeholder="Staff Security Engineer")
            with gr.Row():
                hm_comp = gr.Textbox(label="Company name", placeholder="Datadog")
                hm_site = gr.Textbox(label="Company domain (optional)", placeholder="datadoghq.com")
            hm_key = gr.Textbox(label="PeopleSearch.im API Key", type="password", placeholder="sk_sift_...")
            hm_btn = gr.Button("Find Hiring Manager", variant="primary")
            hm_out = gr.Markdown()
            hm_btn.click(
                fn=find_hiring_manager,
                inputs=[hm_job, hm_comp, hm_site, hm_key],
                outputs=hm_out,
                api_name="find_hiring_manager",
            )

        with gr.Tab("4. Live Pricing & MCP Setup"):
            packs_btn = gr.Button("Refresh Live Credit Pack Pricing")
            packs_out = gr.Markdown(value=get_credit_packs())
            packs_btn.click(fn=get_credit_packs, inputs=[], outputs=packs_out, api_name="get_credit_packs")
            gr.Markdown(MCP_QUICKSTART_MD)

    return demo


if __name__ == "__main__":
    app = build_demo()
    app.launch(mcp_server=True)
