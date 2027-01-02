# Perplexity, Claude, and Gemini CLI B2B Recruiting & Sales-Ops Playbook (2027)

Connect **Perplexity (Custom MCP Connector)**, **Claude (Web, Desktop, Claude Code)**, and **Gemini CLI / Google ADK** directly to live B2B people search and live SMTP-verified work emails with **no annual seat contracts**.

- **Remote MCP Endpoint (Streamable HTTP + OAuth 2.1):** `https://peoplesearch.im/api/mcp`
- **Local stdio bridge (Node.js 18+):** `npx -y peoplesearch-mcp`
- **Free starter allowance:** 10 free credits on signup (up to 5 people with live SMTP-verified work emails). Searching previews is free; any unfound email is refunded automatically.

## 1. Quick Connect by AI Assistant

### Claude (Desktop, Web, Claude Code)
Add the remote MCP connector at `https://peoplesearch.im/api/mcp` (OAuth 2.1 sign-in, no manual key copy required), or drop this into `.mcp.json` for Claude Code:

```json
{
  "mcpServers": {
    "peoplesearch": {
      "type": "http",
      "url": "https://peoplesearch.im/api/mcp",
      "headers": {
        "Authorization": "Bearer ${PEOPLESEARCH_API_KEY}"
      }
    }
  }
}
```

Guide: https://peoplesearch.im/mcp/claude?utm_source=github&utm_medium=workflows&utm_campaign=q1_2027_ai_playbooks

### Perplexity (Pro & Enterprise Custom MCP Connector)
In Perplexity Settings -> Connectors -> Add Custom MCP:
- **Transport:** Streamable HTTP
- **Server URL:** `https://peoplesearch.im/api/mcp`
- **Authentication:** OAuth 2.1 (recommended) or `Authorization: Bearer sk_sift_YOUR_API_KEY`

Guide: https://peoplesearch.im/mcp/perplexity?utm_source=github&utm_medium=workflows&utm_campaign=q1_2027_ai_playbooks

### Gemini CLI & Google ADK
Install the official Gemini CLI extension in one command:

```bash
gemini extensions install https://github.com/founden-bot/peoplesearch-mcp
```

Or add directly to `~/.gemini/settings.json`:

```json
{
  "mcpServers": {
    "peoplesearch": {
      "httpUrl": "https://peoplesearch.im/api/mcp",
      "headers": {
        "Authorization": "Bearer $PEOPLESEARCH_API_KEY"
      }
    }
  }
}
```

Guide: https://peoplesearch.im/mcp/gemini?utm_source=github&utm_medium=workflows&utm_campaign=q1_2027_ai_playbooks

## 2. Copy-Paste Recruiting & Sales-Ops Prompts

### Workflow A: Find Newly Hired Q1 2027 Decision-Makers (First 90 Days in Role)
> Use PeopleSearch.im `find_new_decision_makers` (or `people_search` with `max_role_months: 6` and `role_recency_mode: "new_hire"`) to find VP of Sales, CRO, and Head of RevOps leaders hired in the last 6 months at US B2B SaaS companies with 50 to 500 employees. Preview 15 matches free first, show me the top 10 by relevance, and then reveal live SMTP-verified work emails for the ones I approve.

### Workflow B: Hiring Manager Lookup for Active Recruiting & Outbound
> Find the most likely hiring manager (VP Engineering, Director of Product, or Head of Talent) at `linear.app`, `posthog.com`, and `vercel.com` using PeopleSearch.im. Show free previews with title and tenure first, then unlock verified work emails for the best single contact per company.

### Workflow C: Multi-Company Account List Enrichment (Zero Seat Fees)
> For each company domain in this list (`stripe.com`, `figma.com`, `notion.so`, `datadog.com`), search for the Head of Demand Generation or VP Marketing using PeopleSearch.im. Batch-unlock verified work emails in one call (`find_work_emails`) and output a clean CSV with columns: `name, title, company, domain, work_email, email_confidence, linkedin_url`.

Need browser-based bulk CSV enrichment without an AI client? Upload a company list directly at https://peoplesearch.im/tools/company-list.

## 3. Transparent 2027 Pricing (Pay-As-You-Go vs. Annual Seat Contracts)

Every search preview is free. Unlocking a full profile costs 1 credit; live SMTP email lookup costs 1 credit (automatically refunded if no deliverable email is confirmed). Credits purchased from December 29, 2026 onward are valid for **12 months from purchase**.

| Tier | Billing | Price | Credits | Approx. Verified Contacts | Seat Fees |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Free Starter** | On signup | $0 | 10 | Up to 5 | $0 |
| **Trial Pack** | One-time | $5 | 100 (150 w/ 7-day +50% bonus) | 50 to 75 | $0 |
| **Starter Pack** | One-time | $19 | 500 (750 w/ 7-day +50% bonus) | 250 to 375 | $0 |
| **Scale Pack** | One-time | $50 | 1,800 (2,700 w/ 7-day +50% bonus) | 900 to 1,350 | $0 |
| **Agency Pack** | One-time | $150 | 5,600 (8,400 w/ 7-day +50% bonus) | 2,800 to 4,200 | $0 |
| **Enterprise Bulk** | One-time | $299 | 11,000 | ~5,500 | $0 |
| **Volume Team** | One-time | $499 | 19,000 | ~9,500 | $0 |
| **Starter Monthly** | Rollover (cancel anytime) | $19/mo ($15.20 mo 1 through Jan 15) | 600/mo | ~300/mo | $0 |
| **Growth Monthly** | Rollover (cancel anytime) | $49/mo ($39.20 mo 1 through Jan 15) | 1,800/mo | ~900/mo | $0 |
| **Agency Monthly** | Rollover (cancel anytime) | $149/mo ($119.20 mo 1 through Jan 15) | 6,000/mo | ~3,000/mo | $0 |

- Optional **Auto-Top-Up** is available on `$19` through `$499` credit packs with configurable low-balance triggers and monthly spend caps.
- Shared team credit pools and Stripe PDF invoices: https://peoplesearch.im/teams
- Full pricing & calculator: https://peoplesearch.im/pricing
- Machine-readable discovery: `https://peoplesearch.im/llms.txt`, `https://peoplesearch.im/.well-known/mcp.json`, `https://peoplesearch.im/openapi.json`
