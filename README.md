# PeopleSearch.im workflows: n8n, Make, Clay and Python recipes for verified work emails

## Zero-Approval Spreadsheet Kits, Go SDK & CLI (New)
- **Gradio 5 + Native MCP Server Space (`huggingface-gradio-mcp-space/`)**: Self-hostable Hugging Face Spaces & Gradio 5.50 app (`mcp_server=True`) with keyless live B2B people-search preview (`POST /api/v1/search`), bring-your-own-key verified email delivery (`POST /api/v1/deliver`), hiring-manager lookup (`POST /api/v1/hiring-manager`), and live Stripe credit-pack pricing (`GET /api/v1/packs`, 6/6 unit tests passing). Agent Skill: `npx -y skills add founden-bot/peoplesearch-claude-gemini-perplexity-kit --skill peoplesearch-gradio-mcp`.
- **Google Sheets Copy-Paste Apps Script (`google-sheets-apps-script/`)**: 7 custom formulas (`=PEOPLESEARCH_HIRING_MANAGER`, `=PEOPLESEARCH_DECISION_MAKERS`, `=PEOPLESEARCH_NEW_LEADERS`, `=PEOPLESEARCH_EMAIL`, `=PEOPLESEARCH_VERIFY_EMAIL`, `=PEOPLESEARCH_COMPANY_JOBS`, `=PEOPLESEARCH_CREDITS`) plus 1-click Bulk Enrich Selected Rows menu (25-company batching, 6h cache guard, 3 CSV templates, zero Marketplace approval needed). Agent Skill: `npx -y skills add founden-bot/peoplesearch-claude-gemini-perplexity-kit --skill peoplesearch-google-sheets`.
- **Microsoft Excel Power Query M & Office Scripts (`excel-power-query-and-office-scripts/`)**: Drop-in Power Query (`PowerQuery_EnrichAccounts.pq`) for Excel Desktop and Office Script (`OfficeScript_EnrichRows.ts`) for Microsoft 365 Web & Desktop (25-company batching, skips populated email rows, zero AppSource approval needed).
- **Official Go SDK & CLI (`pkg.go.dev`)**: Zero-dependency Go 1.22+ SDK and `peoplesearch` CLI (`go get github.com/founden-bot/peoplesearch-go@v1.0.0`, `go install github.com/founden-bot/peoplesearch-go/cmd/peoplesearch@v1.0.0`, Homebrew: `brew install founden-bot/tap/peoplesearch`). Agent Skill: `npx -y skills add founden-bot/peoplesearch-claude-gemini-perplexity-kit --skill peoplesearch-go`.

## Q1 2027 Recruiting & Clay Outbound CLI Kits (npm + Agent Skills)
- **Q1 Recruiting & Hiring Manager Sourcing Kit (`q1-2027-recruiting-kit/`)**: Zero-dependency CLI & SDK (`npx peoplesearch-recruiting@1.0.1`) for Greenhouse/Lever/Ashby ATS hiring managers, candidate sourcing (`newOnly: true`), and Verified-only ATS CSV export (measured **61.1%** Recruiting/HR verified email hit rate, 0 credits on misses). Agent Skill: `npx -y skills add founden-bot/peoplesearch-claude-gemini-perplexity-kit --skill peoplesearch-recruiting`.
- **Clay HTTP API & Outbound Sequencer Waterfall Kit (`q1-2027-clay-outbound-waterfall/`)**: 6 copy-paste Clay HTTP API JSON recipes plus zero-dependency CLI (`npx clay-peoplesearch@1.0.1`) exporting Verified-only CSVs formatted for **Instantly**, **Smartlead**, **Lemlist**, and **Clay** (measured **85.7%** search match rate, **60.0%** C-suite email hit rate, 71,035 misses auto-refunded). Agent Skill: `npx -y skills add founden-bot/peoplesearch-claude-gemini-perplexity-kit --skill clay-peoplesearch`.
- **Dedicated Non-ChatGPT Assistant Guides**: [Claude MCP](https://peoplesearch.im/mcp/claude) · [Perplexity MCP](https://peoplesearch.im/mcp/perplexity) · [Gemini CLI & Google ADK](https://peoplesearch.im/mcp/gemini) · [Clay HTTP API](https://peoplesearch.im/developers/clay) · [Verified n8n Cloud Node](https://peoplesearch.im/developers/n8n) · [Pricing (from $5, $0 seat fees)](https://peoplesearch.im/pricing)


Copy-paste automations for [PeopleSearch.im](https://peoplesearch.im): find the decision makers at a list of companies, enrich a sheet of names with verified work emails, build a lead list from a plain-English search, and verify email lists. Every recipe calls the PeopleSearch.im REST API with your API key. Searching is free; a person costs 1 credit and their verified work email 1 more, refunded when none is found. New accounts get 10 free credits.


## Perplexity, Claude, and Gemini CLI Playbook (2027)
- **Full Remote MCP Playbook & Prompt Pack:** [`perplexity-claude-gemini-mcp/README.md`](./perplexity-claude-gemini-mcp/README.md) (Streamable HTTP OAuth 2.1 at `https://peoplesearch.im/api/mcp`, Gemini CLI extension `gemini extensions install https://github.com/founden-bot/peoplesearch-mcp`, copy-paste Q1 recruiting and sales-ops prompts, and transparent 2027 `$5-$499` credit-pack pricing with `$0` seat fees and automatic refunds on unfound emails).
- **Open 2027 Benchmark Dataset (JSON + CSV):** [Zenodo DOI 10.5281/zenodo.25887307](https://zenodo.org/record/25887307)

Get a key: https://peoplesearch.im/developers

## A list of companies to the people at each (the account-list job)

| Where | Recipe |
| --- | --- |
| Website, no code | [Company List to Contacts](https://peoplesearch.im/tools/company-list): upload a CSV, preview free, get the people with emails |
| n8n | [`n8n/first-list.json`](n8n/first-list.json): start here: one person at each of your companies, with their work email (paste it on the canvas, add your key, run it) |
| n8n | [`n8n/account-research-google-sheets.json`](n8n/account-research-google-sheets.json): research target accounts every morning (Companies tab in, Contacts tab out) |
| Python | [`python/company_list_to_contacts.py`](python/company_list_to_contacts.py): a CSV of companies in, a CSV of contacts with emails out, standard library only |
| Clay | [`clay/README.md`](clay/README.md#the-right-contacts-at-an-account): the right contacts at an account, as an HTTP API column |
| Claude | The connector's prompt "Find decision makers at a list of companies" (https://peoplesearch.im/mcp) |

## n8n

Import a file with **Import from File** (or Import from URL with the raw link). The workflows use n8n's HTTP Request node, or the verified community node [n8n-nodes-peoplesearch](https://www.npmjs.com/package/n8n-nodes-peoplesearch). Your key, and where it goes: [peoplesearch.im/developers/n8n](https://peoplesearch.im/developers/n8n).

- [`n8n/first-list.json`](n8n/first-list.json): Start here: one person at each of your companies, with their work email
- [`n8n/account-research-google-sheets.json`](n8n/account-research-google-sheets.json): Research target accounts every morning
- [`n8n/enrich-google-sheet.json`](n8n/enrich-google-sheet.json): Enrich a Google Sheet of names and companies with verified work emails
- [`n8n/lead-list-google-sheets.json`](n8n/lead-list-google-sheets.json): Build a lead list in Google Sheets from a plain-English search

## Make

Create a scenario, open the three-dot menu, **Import Blueprint**, and pick the file. Then connect Google (or HubSpot) and a PeopleSearch.im connection (your API key).

| Blueprint | What it does | Cost |
| --- | --- | --- |
| [`make/enrich-contacts-google-sheets.json`](make/enrich-contacts-google-sheets.json) | **Add a verified work email to every contact in a Google Sheet.** Watches a sheet of your own contacts. For each new row it looks up that person's verified work email from their name and company, and writes the email and how sure it is back to the same row. | 2 credits for each email found, nothing when none is found |
| [`make/enrich-contacts-hubspot.json`](make/enrich-contacts-hubspot.json) | **Add a verified work email to new HubSpot contacts that have none.** Watches HubSpot for new contacts. When one has a name and a company or website but no email, it looks up that person's verified work email and writes it to the contact record. Contacts that already have an email are skipped and cost nothing. | 2 credits for each email found, nothing when none is found. Each run looks at up to 10 new contacts |
| [`make/lead-list-google-sheets.json`](make/lead-list-google-sheets.json) | **Build a sales lead list from a plain-English search.** Describes the people you want in plain English, finds them, looks up each one's verified work email and adds a row per person to a Google Sheet: name, job title, company, website, location, LinkedIn profile, email and how sure the email is. | 1 credit per person found, and 1 credit more for each verified email, refunded when none is found (2 credits for a person with an email) |
| [`make/candidate-list-google-sheets.json`](make/candidate-list-google-sheets.json) | **Build a candidate list for a role.** The same scenario aimed at sourcing: describe the role, the level and the place, and each person who fits lands in your sheet with their LinkedIn profile and a verified work email, ready for your outreach tool or ATS import. | 1 credit per person found, and 1 credit more for each verified email, refunded when none is found (2 credits for a person with an email) |
| [`make/work-email-webhook.json`](make/work-email-webhook.json) | **Find a work email from any CRM, form or script.** Gives you a web address that takes a first name, last name and company as JSON and answers with the person's verified work email, job title and LinkedIn profile. Call it from a CRM workflow, a form or your own code. | 2 credits for each email found, nothing when none is found |
| [`make/lead-list-webhook.json`](make/lead-list-webhook.json) | **Get a lead list with verified emails from one web request.** Send a plain-English search and a limit to a web address and get back a list of people with their verified work emails as JSON, for a workflow that fills a CRM or an outreach tool. | 1 credit per person found, and 1 credit more for each verified email, refunded when none is found |
| [`make/list-email-webhook.json`](make/list-email-webhook.json) | **Find verified work emails for a whole list of people from one web request.** Send a list of people (first name, last name and company each) to a web address in one request, and get the list back as JSON with each person's verified work email, how sure it is and their LinkedIn profile, in the order you sent them. For a spreadsheet script, a CRM export or an outreach tool that holds a list. If the account runs out of credits partway, the rest of the list still comes back, each with how to add credits. | 2 credits for each email found, nothing for a person with none |
| [`make/verify-list-webhook.json`](make/verify-list-webhook.json) | **Verify a whole list of email addresses from one web request.** Send a list of email addresses before you email them, and get each one's verdict back as JSON (deliverable, undeliverable, risky or unknown) with the reason, checked against the domain's mail servers and the mailbox itself without sending anything. | 1 credit per mailbox checked, nothing for an address that is malformed or whose domain takes no email |

In Make's template gallery: [Find a verified work email for a name and company sent to a webhook](https://www.make.com/en/templates/20381-find-verified-work-emails-for-people-in-google-sheets-with-peoplesearch-im); [Build a lead list with verified work emails from a plain-English search sent to a webhook](https://www.make.com/en/templates/20382-build-a-lead-list-in-google-sheets-from-a-plain-english-search-with-peoplesearch-im).

## Clay

[`clay/README.md`](clay/README.md): HTTP API column recipes (work email from name and domain, LinkedIn profile, email from a LinkedIn URL, the right contacts at an account).

## Python

```bash
export PEOPLESEARCH_API_KEY=sk_sift_...
python3 python/company_list_to_contacts.py companies.csv --who "Head of sales or VP of sales" --per 2 > contacts.csv
```

The full SDK and CLI: https://github.com/founden-bot/peoplesearch-python

## AI agents (MCP)

Remote MCP server: `https://peoplesearch.im/api/mcp` (ChatGPT app, Claude connector, Cursor, any MCP client). Local stdio bridge: `npx peoplesearch-mcp` (https://github.com/founden-bot/peoplesearch-mcp).

## License

MIT. The recipes are free to copy and change. The data comes from PeopleSearch.im under its terms: https://peoplesearch.im/legal/terms

## Postman API Network & HTTP 402 Pay-Per-Call (x402 / Stripe MPP)

- **Public Postman Workspace (all 29 live endpoints):** [PeopleSearch.im on Postman API Network](https://www.postman.com/peoplesearchim/peoplesearch-im-people-search-email-finder-api/overview)
- **12 HTTP 402 Pay-Per-Call Endpoints (no API key or subscription):** [`/.well-known/x402.json`](https://peoplesearch.im/.well-known/x402.json) covers 6 instant company/domain intelligence endpoints ($0.01 to $0.02/call) plus 6 B2B people and verified email endpoints over Base USDC (x402) and Stripe MPP.
- **Full OpenAPI 3.1 Spec:** [`https://peoplesearch.im/openapi.json`](https://peoplesearch.im/openapi.json)

## Multi-Assistant MCP & Q1 2027 Prospecting

Use the same PeopleSearch.im API key and shared credit balance ($0 seat fees) across every AI assistant:

- **Claude (Claude.ai, Desktop, Claude Code):** [Claude MCP & Official Plugin Guide](https://peoplesearch.im/mcp/claude)
- **Perplexity (Desktop, Comet, Sonar workflows):** [Perplexity MCP Prospecting Guide](https://peoplesearch.im/mcp/perplexity)
- **Gemini CLI:** Official Gemini CLI Extensions Gallery (`gemini extensions install https://github.com/founden-bot/peoplesearch-mcp`)
- **Pricing:** 10 free credits on signup, Monthly Rollover Plans from $19/mo (unused credits roll over, cancel anytime), or one-time packs from $5, valid for 12 months, at [peoplesearch.im/pricing](https://peoplesearch.im/pricing).

## HubSpot Operations Hub Custom Code Actions (`hubspot/`)

Zero-dependency Node.js 20 workflow actions to find verified work emails for HubSpot Contacts, verify addresses before sequences, and discover decision makers for target HubSpot Companies (guide: https://peoplesearch.im/developers/hubspot).

## Airtable Scripting Extension & Automations (`airtable/`)

Zero-dependency Airtable scripts to enrich Leads tables with verified work emails, auto-enrich new rows in Airtable Automations, and populate Contacts from a Companies table (guide: https://peoplesearch.im/developers/airtable).

## Windmill TypeScript Scripts (`windmill/`)

Zero-dependency TypeScript (Bun) scripts and `peoplesearch` Resource Type schema for Windmill flows (guide: https://peoplesearch.im/developers/windmill).

## Mastra AI Agent Tools & MCP (`mastra/`)

Hosted `@mastra/mcp` MCPClient configuration and zero-dependency Mastra agent tools (cookbook: https://peoplesearch.im/developers/cookbooks/mastra).

## Raycast Extension (`raycast/`)

Open-source MIT Raycast extension for macOS & Windows with Search People, Find Work Email, and Verify Email commands (guide: https://peoplesearch.im/developers/raycast).

## High-Volume Packs ($5 to $499), Auto-Top-Up & Teams

- **One-time prepaid packs (valid for 12 months, $0 seat fees):** Trial **$5** (100 cr; 150 cr with week-1 +50% Welcome bonus), Starter **$19** (500 cr), Scale **$50** (1,800 cr), Agency **$150** (5,600 cr), Enterprise Bulk **$299** (11,000 cr), and Volume Team **$499** (19,000 cr, $0.026/cr).
- **Threshold Auto-Top-Up:** Opt in on any $19 to $499 pack so your balance refills automatically at 50 credits (configurable threshold 5 to 10,000 cr and monthly cap up to $20,000/mo, off anytime).
- **Verified-only CSV deliverability & zero duplicate spend:** Separate mail-server-confirmed (`Verified`) addresses from uncertain rows, refund unfound emails automatically, skip previously unlocked people (`newOnly` / `new_only`), and download instant Stripe PDF team invoices.
- **Built for recruiters, outbound sales teams, researchers, and AI-agent developers:** Estimate shared team credit pools at <https://peoplesearch.im/teams?utm_source=github&utm_medium=readme>, or read the [2027 pay-as-you-go contact lookup guide](https://peoplesearch.im/blog/pay-as-you-go-b2b-contact-lookup-without-annual-contracts-2027?utm_source=github&utm_medium=readme).

## Live Q1 2027 People-Finding & Work-Email Accuracy Benchmark

Measured across **1,000 external production searches** (**85.7% match rate**: **89.0%** industry+geo+role, **88.0%** company+role, **80.1%** person-name) and **953 completed external work-email lookups** (**53.4% live verified hit rate**: **61.1%** recruiting/HR, **60.0%** C-suite/founders, **55.0%** finance/ops/legal, **100% automatic 1-credit refund on misses**, **71,035 refunds** all-time):

- [Full Q1 2027 Benchmark & Methodology](accuracy-benchmark-q1-2027/README.md)
- [Q1 Recruiter & Talent Sourcing Playbook](accuracy-benchmark-q1-2027/playbooks/q1-recruiter-workflow.md)
- [OSINT & Due-Diligence Investigator Playbook](accuracy-benchmark-q1-2027/playbooks/osint-investigator-workflow.md)
- [Zero-Dependency Python 25-Domain Batch Researcher](accuracy-benchmark-q1-2027/playbooks/b2b-researcher-batch.py)
- Machine-readable CSV/JSON: [role_hit_rates_q1_2027.csv](accuracy-benchmark-q1-2027/data/role_hit_rates_q1_2027.csv), [query_match_rates_q1_2027.csv](accuracy-benchmark-q1-2027/data/query_match_rates_q1_2027.csv), [accuracy_summary_q1_2027.json](accuracy-benchmark-q1-2027/data/accuracy_summary_q1_2027.json)

## Run Worked Q1 2027 Examples in One Click (Google Colab, Free Keyless Previews)

Launch directly in your browser (Part 1 runs with zero account and zero API key):

- **Q1 Recruiting & Hiring Manager Sprint:** [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/founden-bot/peoplesearch-python/blob/main/examples/notebooks/q1_recruiting_hiring_manager_sprint.ipynb) (`find_hiring_manager`, `deliver_people(..., new_only=True)`, CSV export)
- **25-Domain B2B Company-List Enrichment:** [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/founden-bot/peoplesearch-python/blob/main/examples/notebooks/q1_b2b_company_list_enrichment.ipynb) (`POST /api/v1/companies/people`, 0 credits on empty companies, CSV export)
- **Claude, Gemini & Perplexity MCP Agent:** [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/founden-bot/peoplesearch-python/blob/main/examples/notebooks/q1_claude_gemini_perplexity_mcp_agent.ipynb) (Anthropic Claude tool schemas, Google ADK, Perplexity & Remote MCP `https://peoplesearch.im/api/mcp`)

**Q1 2027 Billing & Procurement:** Start with 10 free credits, a **$5 Trial pack (150 credits w/ +50% welcome bonus)**, **Growth Monthly Rollover ($39.20 Month 1 through Jan 15, then $49/mo for 1,800 rollover credits, cancel in 1 click)** at [peoplesearch.im/pricing?billing=monthly](https://peoplesearch.im/pricing?billing=monthly), or metered hourly enterprise billing (**$0.04/credit**, AWS Standard Contract) on [AWS Marketplace](https://peoplesearch.im/developers/aws-marketplace). Audited Q1 2027 accuracy dataset: [DOI 10.5281/zenodo.25889070](https://zenodo.org/records/25889070).


## AWS Marketplace Starter Kit (Amazon Bedrock Agents, AWS Lambda, SAM)

Procure PeopleSearch.im under the Standard Contract for AWS Marketplace (`$0.04/credit` metered hourly, product code `2o34wh4q0a4kp908kxg5k170k`) and deploy in 3 minutes:

- [`aws-marketplace/README.md`](aws-marketplace/README.md): Setup guide and live Q1 2027 accuracy numbers
- [`aws-marketplace/bedrock-action-group-openapi.yaml`](aws-marketplace/bedrock-action-group-openapi.yaml): OpenAPI 3.0 Action Group schema for Amazon Bedrock Agents
- [`aws-marketplace/lambda_enricher.py`](aws-marketplace/lambda_enricher.py): Zero-dependency Python 3.12 AWS Lambda handler for Bedrock Agents, EventBridge, and Step Functions
- [`aws-marketplace/template.yaml`](aws-marketplace/template.yaml): AWS SAM / CloudFormation template

## Claude, Perplexity, Gemini & TypeScript Agent Packages (Q1 2027)

- **Claude Code Skill + Gemini CLI Extension + Perplexity Sonar Kit:** https://github.com/founden-bot/peoplesearch-claude-gemini-perplexity-kit
- **Mastra AI Agents (`mastra/`):** `npm install mastra-peoplesearch@1.0.0`
- **Windmill Workflows (`windmill/`):** `npm install windmill-peoplesearch@1.0.0`
- **Vercel AI SDK (Claude / Gemini / Perplexity):** `npm install peoplesearch-ai-sdk@2.2.0`
- **Proxycurl Drop-in Replacement:** `npm install peoplesearch-proxycurl-shim@1.2.0`
- **Airtable Recruiting & Outbound Scripts (`airtable/`):** `npm install airtable-peoplesearch@1.0.1`
- **HubSpot Operations Hub RevOps Actions (`hubspot/`):** `npm install hubspot-peoplesearch@1.0.1`
- **AWS Strands Agents + Amazon Bedrock & Anthropic Claude Agent SDK Examples:** https://github.com/founden-bot/peoplesearch-python/tree/main/examples
- **Official MCP Registry (`v1.10.2`) & OCI Docker MCP Image:** `im.peoplesearch/email-finder` | `ghcr.io/founden-bot/peoplesearch-mcp:0.1.1`
- **Open Agent Discovery & AI Docs:** [Global A2A Registry](https://www.a2a-registry.org/agent/im.peoplesearch.peoplesearchim) | [Context7 AI Docs](https://context7.com/founden-bot/peoplesearch-workflows) | [skills.sh](https://skills.sh/founden-bot/peoplesearch-claude-gemini-perplexity-kit)
