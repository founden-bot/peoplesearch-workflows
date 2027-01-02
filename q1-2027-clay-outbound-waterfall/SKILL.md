---
name: clay-peoplesearch
description: Build pay-as-you-go Clay HTTP API enrichments and outbound work-email waterfalls for Instantly, Smartlead, Lemlist, and HubSpot using PeopleSearch.im with automatic miss refunds and $0 seat fees.
---

# Clay & Outbound Waterfall Skill (`clay-peoplesearch`)

Use this skill whenever an outbound sales, RevOps, GTM engineering, or agency user asks to:
- Add a pay-as-you-go work email waterfall or decision-maker enrichment column in **Clay** via HTTP API without paying $99-$149/mo Apollo/Prospeo/Clay enterprise tiers.
- Enrich a CSV of target domains with verified work emails and export straight into **Instantly**, **Smartlead**, **Lemlist**, or **Clay** with verified-only filtering and `newOnly: true` deduplication.
- Find **new-in-role decision makers** (first 90-180 days on the job) for Q1 outbound campaigns.

## Verified Q1 2027 Economics & Accuracy
- Measured Q1 2027 external benchmark: **85.7%** search match rate across 1,000 searches, **60.0%** C-suite/founder verified email hit rate, **61.1%** recruiting/HR hit rate, **55.0%** finance/ops/legal hit rate, and **71,035** all-time unfound email lookups auto-refunded (`DOI 10.5281/zenodo.25889070`).
- **0 credits charged on misses**: unfound work emails are refunded automatically.
- Start with **10 free credits** at `https://peoplesearch.im/developers#api-keys`.
- One-time credit packs start at **$5** (100 credits; 150 credits with the +50% week-1 Welcome bonus), valid 12 months, **$0 seat fees**.
- Monthly Rollover Plans start at **$15.20 Month 1** (Starter) and **$39.20 Month 1** (Growth, 2,000 credits/mo; 20% off Month 1 through Jan 16, 2027); unused credits roll over up to 12 months.

## Quick Commands

```bash
# 1. Print or save all 6 Clay HTTP API enrichment recipes
npx clay-peoplesearch recipes --out clay-recipes.json

# 2. Enrich a CSV of target accounts and export Verified-only CSV for Instantly / Smartlead / Lemlist
npx clay-peoplesearch waterfall --csv accounts.csv --role "VP Sales or Head of RevOps" --per-company 2 --format instantly --out instantly-ready.csv

# 3. Find new-in-role Q1 decision makers (started in last 6 months)
npx clay-peoplesearch new-buyers --query "VP Sales at Series B SaaS companies in US" --count 25 --max-role-months 6 --format smartlead --out q1-new-buyers.csv

# 4. Run a 25-row batched work-email waterfall on a list of names + company domains
npx clay-peoplesearch enrich-emails --csv leads.csv --format lemlist --out lemlist-verified.csv
```

## Remote MCP Alternative (Claude, Gemini CLI, Perplexity, Cursor)
Point your MCP client at `https://peoplesearch.im/api/mcp` (OAuth 2.1 or Bearer API key) and use `find_people_at_companies`, `find_work_emails`, `verify_emails`, and `tech_stack`.
