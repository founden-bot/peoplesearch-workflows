# Clay HTTP API & Outbound Waterfall Kit for PeopleSearch.im (`clay-peoplesearch`)

Zero-dependency **Clay HTTP API enrichment recipes**, **outbound work-email waterfall CLI**, and **AI Agent Skill** for GTM engineers, RevOps teams, and B2B outbound agencies powered by [PeopleSearch.im](https://peoplesearch.im/developers/clay).

Enrich Clay tables with verified work emails and decision makers, or run a standalone CSV waterfall straight into **Instantly**, **Smartlead**, **Lemlist**, and **HubSpot** with **$0 seat fees** and **automatic miss refunds**.

## Why Outbound Teams Add PeopleSearch.im to Clay & Sequencer Waterfalls
- **Automatic miss refunds**: every unfound work email lookup is refunded automatically (**71,035** misses refunded all-time).
- **Verified Q1 2027 live accuracy**: **85.7%** search match rate across 1,000 external searches, **60.0%** C-suite/founder verified email hit rate, **61.1%** Recruiting/HR hit rate, **55.0%** Finance/Ops/Legal hit rate (Zenodo DOI `10.5281/zenodo.25889070`).
- **Built-in deduplication (`newOnly: true`)**: weekly or monthly Clay and CLI runs skip contacts you already unlocked.
- **Pay-as-you-go or Monthly Rollover**:
  - Start with **10 free credits**: [Create a free API key](https://peoplesearch.im/developers#api-keys)
  - **One-time packs from $5** (100 credits; 150 credits with +50% week-1 Welcome bonus), valid for 12 months
  - **Monthly Rollover Plans** (20% off Month 1 through Jan 16, 2027: Starter **$15.20 mo 1**, Growth **$39.20 mo 1**, Agency **$119.20 mo 1**; unused credits roll over for up to 12 months): [See pricing](https://peoplesearch.im/pricing)

## Install

```bash
# Run CLI directly with npx
export PEOPLESEARCH_API_KEY="sk_sift_your_key"
npx clay-peoplesearch --help

# Install as an AI Agent Skill (Claude Code, Gemini CLI, Cursor, Windsurf, Cline)
npx -y skills add founden-bot/peoplesearch-claude-gemini-perplexity-kit --skill clay-peoplesearch

# Or add to your Node.js project
npm install clay-peoplesearch
```

## 6 Copy-Paste Clay HTTP API Enrichment Recipes

Generate the JSON file locally:
```bash
npx clay-peoplesearch recipes --out clay-http-api-recipes.json
```

Included Clay HTTP API columns (rate limit: 5 req/sec, Bearer header saved once per Clay workspace):
1. **Find Decision Makers + Verified Work Emails at Account** (`POST /api/v1/companies/people`, `newOnly: true`)
2. **Work Email Waterfall by Name + Domain** (`POST /api/v1/emails`, miss auto-refunded)
3. **LinkedIn URL to Verified Work Email** (`POST /api/v1/linkedin/email`)
4. **New-in-Role Q1 Decision Makers** (`POST /api/v1/deliver`, `maxRoleMonths: 6`, `roleRecencyMode: "new_hire"`)
5. **Live SMTP Email Verification** (`POST /api/v1/verify-email`)
6. **Live Company Tech Stack + ATS Jobs** (`GET /api/v1/tech-stack`)

Full walkthrough: [peoplesearch.im/developers/clay](https://peoplesearch.im/developers/clay)

## Standalone Outbound Sequencer Waterfalls (Instantly, Smartlead, Lemlist)

```bash
# Account list CSV -> Verified-only Instantly import CSV
npx clay-peoplesearch waterfall \
  --csv target-accounts.csv \
  --role "VP Sales or Head of RevOps" \
  --per-company 2 \
  --format instantly \
  --out instantly-q1.csv

# New-in-role decision makers -> Smartlead CSV
npx clay-peoplesearch new-buyers \
  --query "Head of Growth at B2B SaaS companies in US" \
  --count 25 \
  --max-role-months 6 \
  --format smartlead \
  --out smartlead-new-buyers.csv

# Name + Domain CSV -> 25-row batched email waterfall -> Lemlist CSV
npx clay-peoplesearch enrich-emails \
  --csv prospects.csv \
  --format lemlist \
  --out lemlist-verified.csv
```

## Connect to Claude, Gemini CLI, Perplexity, and n8n
- **Remote MCP Server**: `https://peoplesearch.im/api/mcp`
- **Claude MCP Guide**: [peoplesearch.im/mcp/claude](https://peoplesearch.im/mcp/claude)
- **Gemini CLI Guide**: [peoplesearch.im/mcp/gemini](https://peoplesearch.im/mcp/gemini)
- **Perplexity MCP Guide**: [peoplesearch.im/mcp/perplexity](https://peoplesearch.im/mcp/perplexity)
- **Verified n8n Cloud Node**: `n8n-nodes-peoplesearch` ([peoplesearch.im/developers/n8n](https://peoplesearch.im/developers/n8n))

## License
MIT
