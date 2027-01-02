# Q1 2027 Recruiting & B2B Prospecting AI Agents (PeopleSearch.im)

Runnable Python, AWS Strands, n8n, and Remote MCP workflows for Q1 2027 recruiting, newly-hired decision-maker outreach, and multi-account B2B enrichment with live-verified work emails.

No annual seat contracts. Start with 10 free credits (up to 5 full profiles with live-verified work emails; unfound emails are refunded automatically), then scale with one-time credit packs ($5 to $499, valid 12 months, optional Auto-Top-Up), Monthly Rollover Plans (20% off Month 1 through Jan 15, 2027), or consolidated AWS Marketplace billing ($0.04/credit).

## Workflows Included

1. **Newly Hired Decision-Makers (First 90 Days)** (`q1_new_decision_makers.py`)
   - Targets VPs, CROs, CTOs, and department heads who started a new role in the last 3 months (`maxRoleMonths: 3`, `roleRecencyMode: "new_hire"`).
   - Uses `newOnly: true` so weekly runs never charge for previously unlocked contacts.
   - Exports a clean CSV with live email verification status.
   - Web tool: [New Decision-Makers Finder](https://peoplesearch.im/tools/new-decision-makers)

2. **Hiring Manager & Multi-Company Recruiting Helper** (`recruiting_hiring_manager_agent.py`)
   - Takes a live job posting URL or role + company for a 0-credit preview via `POST /api/v1/hiring-manager`.
   - Enriches up to 25 target domains per call via `POST /api/v1/companies/people` (0 credits when a domain has no matching contact).
   - Web tools: [Hiring Manager Finder](https://peoplesearch.im/tools/hiring-manager-finder) | [Company List CSV](https://peoplesearch.im/tools/company-list)

3. **AWS Strands Agents + Remote MCP Starter** (`aws_strands_account_enricher.py`)
   - Connects AWS Strands / Bedrock agents to the hosted Remote MCP server at `https://peoplesearch.im/api/mcp`.
   - Works with both direct API keys and consolidated AWS Marketplace subscriptions ([AWS Marketplace Guide](https://peoplesearch.im/developers/aws-marketplace)).

4. **Weekly Q1 New-Hire Outbound Workflow for n8n** (`q1-new-decision-makers-weekly.json`)
   - Import directly into n8n Cloud or self-hosted n8n alongside `n8n-nodes-peoplesearch`.

5. **Multi-API Prospect & Account Research Pipeline** (`prospect_research_pipeline.py`)
   - Step 1: Finds target decision-makers with live-verified work emails via PeopleSearch.im (`POST /api/v1/deliver`).
   - Step 2: Enriches each unique prospect domain with live homepage Markdown (`POST /v1/scrape`) and recent Google News headlines (`POST /v1/search`, `vertical="news"`) using [Suprsonic](https://suprsonic.ai/get-api-key) (a sister developer API also built by O-mega Enterprise, Inc.; 25 free credits, one-time packs from $9).
   - Outputs a ready-to-personalize JSON dossier per contact, caching company lookups per domain.

## Quick Start

1. Get a free API key at [peoplesearch.im/developers#api-keys](https://peoplesearch.im/developers#api-keys) (10 free credits included; new accounts get +50% Welcome bonus credits on their first one-time pack within 7 days).
2. Or connect inside Claude, ChatGPT, Cursor, Claude Code, or Perplexity using the hosted OAuth 2.1 Remote MCP URL `https://peoplesearch.im/api/mcp` and run the built-in `find_new_decision_makers`, `source_candidates_recruiting`, or `contacts_at_companies` prompts.
3. Run locally:

```bash
export PEOPLESEARCH_API_KEY="sk_sift_..."
python3 q1_new_decision_makers.py \
  --query "VP of Sales or Head of RevOps at US B2B SaaS companies with 50-500 employees" \
  --months 3 --count 20 --out q1_new_vps_sales.csv
```

## Pricing & Procurement

- **One-time packs (valid 12 months, optional Auto-Top-Up):** $5 Trial (100 cr), $19 Starter (500 cr), $50 Scale (1,800 cr), $150 Agency (5,600 cr), $299 Enterprise Bulk (11,000 cr), $499 Volume Team (19,000 cr).
- **Monthly Rollover Plans (unused credits roll over 12 months, cancel anytime):** Starter ($15.20 mo 1, then $19/mo), Growth ($39.20 mo 1, then $49/mo), Agency ($119.20 mo 1, then $149/mo) through Jan 15, 2027.
- **Volume & teams estimator:** [peoplesearch.im/teams](https://peoplesearch.im/teams)
- **Pricing:** [peoplesearch.im/pricing](https://peoplesearch.im/pricing)
