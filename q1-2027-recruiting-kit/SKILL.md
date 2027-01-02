---
name: peoplesearch-recruiting
description: Find hiring managers from ATS job postings (Greenhouse, Lever, Ashby, Workday), source candidates in plain English, and export live SMTP-verified work emails to ATS-ready CSVs via PeopleSearch.im with $0 seat fees and automatic miss refunds.
---

# PeopleSearch.im Recruiting & Hiring Manager Skill

Use this skill whenever a recruiter, agency, talent team, or job seeker asks to:
- Identify the hiring manager or VP of Talent for an open role (from a Greenhouse, Lever, Ashby, or Workday job URL, or from a company domain + job title).
- Pull active ATS job openings for a target company domain (`GET /api/v1/company-jobs`).
- Source passive candidates or recently hired/layoff-affected talent with live SMTP-verified work emails (`POST /api/v1/deliver` or `POST /api/v1/companies/people`).
- Export a deduplicated (`newOnly: true`), verified-only CSV for Greenhouse, Lever, Ashby, Gem, or HubSpot.

## Verified Q1 2027 Performance & Pricing
- Measured Q1 2027 Recruiting & HR verified work email hit rate: **61.1%** (overall search match rate **85.7%** across 1,000 live external searches; **71,035** all-time unfound email lookups auto-refunded).
- Free preview before spending credits. 1 credit per profile reveal + 1 credit per verified work email (automatically refunded when no work email is confirmed).
- New accounts start with **10 free credits** at `https://peoplesearch.im/developers#api-keys`.
- One-time credit packs start at **$5** (100 base credits, 150 credits with the +50% week-1 Welcome bonus), valid for 12 months, **$0 seat fees**.
- Monthly Rollover Plans start at **$15.20 Month 1** (Starter, 20% off Month 1 through Jan 16, 2027) and **$39.20 Month 1** (Growth, 2,000 credits/mo); unused credits roll over for up to 12 months.

## Quick Commands

```bash
# 1. Inspect live ATS openings (Greenhouse/Lever/Ashby/Workday)
npx peoplesearch-recruiting jobs --domain stripe.com

# 2. Find the hiring manager for an open role (free preview; add --reveal for verified work email)
npx peoplesearch-recruiting hiring-manager --company stripe.com --role "Staff ML Engineer" --reveal

# 3. Source candidates with live-verified work emails (ATS-safe dedupe with newOnly=true)
npx peoplesearch-recruiting source --query "Senior Backend Engineers in London" --count 25 --verified-only --out candidates.csv

# 4. Find hiring managers across a CSV list of hiring companies
npx peoplesearch-recruiting companies --csv hiring-accounts.csv --role "Engineering Manager or VP Engineering" --per-company 2 --verified-only --out hiring-managers.csv
```

## Remote MCP Alternative (Claude, Perplexity, Gemini CLI, Cursor)
Connect directly to `https://peoplesearch.im/api/mcp` via OAuth 2.1 or Bearer API key and call `company_jobs`, `find_hiring_manager`, `find_people`, and `find_people_at_companies`.
