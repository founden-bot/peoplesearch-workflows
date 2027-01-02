# PeopleSearch.im Recruiting & Hiring Manager Sourcing Kit (`peoplesearch-recruiting`)

Zero-dependency Node.js CLI, ES module SDK, and AI Agent Skill for **Q1 recruiting teams, staffing agencies, and talent sourcing workflows** powered by [PeopleSearch.im](https://peoplesearch.im/tools/hiring-manager-finder).

Find hiring managers directly from Greenhouse, Lever, Ashby, and Workday postings, source candidates by role/location/company in plain English, and export deduplicated, live SMTP-verified work emails to ATS-ready CSVs with **$0 seat fees** and **automatic miss refunds**.

## Why Recruiting Teams Switch from Per-Seat Tools
- **61.1% Recruiting & HR verified work email hit rate** (Q1 2027 measured external benchmark across 953 live lookups; **85.7%** search match rate across 1,000 external searches; **71,035** all-time unfound email lookups auto-refunded; DOI `10.5281/zenodo.25889070`).
- **No LinkedIn login or browser cookies**: queries a dedicated B2B professional database + live public ATS boards.
- **$0 seat fees**: share one credit balance across your entire recruiting agency or talent team.
- **Pay-as-you-go or Monthly Rollover**:
  - Start with **10 free credits**: [Create a free API key](https://peoplesearch.im/developers#api-keys)
  - **One-time packs from $5** (100 credits; 150 credits with the +50% week-1 Welcome bonus), valid for 12 months
  - **Monthly Rollover Plans** (20% off Month 1 through Jan 16, 2027: Starter **$15.20 mo 1**, Growth **$39.20 mo 1**, Agency **$119.20 mo 1**; unused credits roll over for up to 12 months, cancel anytime): [See pricing](https://peoplesearch.im/pricing)

## Install

```bash
# Run directly with npx
export PEOPLESEARCH_API_KEY="sk_sift_your_key"
npx peoplesearch-recruiting --help

# Or install as an AI Agent Skill (Claude Code, Gemini CLI, Cursor, Windsurf, Cline)
npx -y skills add founden-bot/peoplesearch-claude-gemini-perplexity-kit --skill peoplesearch-recruiting

# Or install as an npm dependency
npm install peoplesearch-recruiting
```

## CLI Workflows

### 1. Pull live ATS openings for a target company
```bash
npx peoplesearch-recruiting jobs --domain linear.app
```

### 2. Find the hiring manager for an open role (ATS URL or company + title)
```bash
# Free preview
npx peoplesearch-recruiting hiring-manager --company stripe.com --role "Staff ML Engineer"

# Reveal hiring manager + live SMTP-verified work email (miss auto-refunded)
npx peoplesearch-recruiting hiring-manager --url "https://boards.greenhouse.io/company/jobs/12345" --reveal
```

### 3. Source candidates and export Verified-only ATS CSV (Greenhouse / Lever / Ashby / Gem)
```bash
npx peoplesearch-recruiting source \
  --query "Staff Frontend Engineers at Series B SaaS companies in New York" \
  --count 30 \
  --verified-only \
  --out q1-candidates.csv
```

### 4. Batch hiring-manager discovery across a CSV of hiring companies
```bash
npx peoplesearch-recruiting companies \
  --csv hiring-companies.csv \
  --role "VP of Engineering or Engineering Manager" \
  --per-company 2 \
  --verified-only \
  --out hiring-managers.csv
```

## SDK Usage (Node 18+)

```js
import { RecruitingClient, extractPeople, toAtsCsv } from "peoplesearch-recruiting";

const client = new RecruitingClient({ apiKey: process.env.PEOPLESEARCH_API_KEY });

// 1. Check active ATS openings
const jobs = await client.getCompanyJobs("stripe.com");

// 2. Find & reveal hiring manager with verified work email
const hm = await client.findHiringManager({
  company: "stripe.com",
  role: "Staff Infrastructure Engineer",
  reveal: true,
});

// 3. Source deduplicated candidates across a list of target employers
const batch = await client.findPeopleAtCompanies({
  companies: ["linear.app", "vercel.com", "ramp.com"],
  role: "Head of Talent or Recruiting Lead",
  perCompany: 2,
  newOnly: true,
});
const csv = toAtsCsv(extractPeople(batch), { verifiedOnly: true });
```

## Use Inside Claude, Gemini CLI, Perplexity, and n8n
- **Remote MCP Server**: `https://peoplesearch.im/api/mcp` (OAuth 2.1 or Bearer key, 21 tools)
- **Claude Guide**: [peoplesearch.im/mcp/claude](https://peoplesearch.im/mcp/claude)
- **Gemini CLI Guide**: [peoplesearch.im/mcp/gemini](https://peoplesearch.im/mcp/gemini)
- **Perplexity Guide**: [peoplesearch.im/mcp/perplexity](https://peoplesearch.im/mcp/perplexity)
- **Verified n8n Cloud Node**: `n8n-nodes-peoplesearch` ([peoplesearch.im/developers/n8n](https://peoplesearch.im/developers/n8n))
- **Web Tools**: [Hiring Manager Finder](https://peoplesearch.im/tools/hiring-manager-finder) · [Layoff Notices for Recruiters](https://peoplesearch.im/tools/layoff-notices) · [Company List to Contacts](https://peoplesearch.im/tools/company-list)

## License
MIT
