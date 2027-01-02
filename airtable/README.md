# PeopleSearch.im for Airtable

Zero-dependency Airtable Scripting Extension and Automation scripts for finding verified work emails and discovering decision makers directly inside any Airtable base.

Full setup guide: https://peoplesearch.im/developers/airtable

## Scripts included

1. `scripts/enrich-table-work-emails.js` (Scripting Extension)
   - Prompts for your Leads/Contacts table and fields, skips rows that already have an email, fetches live-verified work emails, batches `updateRecordsAsync` in chunks of 50, and stops cleanly with a top-up link on HTTP 402.
   - Cost: 2 credits per email found (misses refunded automatically).

2. `scripts/automation-enrich-new-row.js` (Airtable Automation "Run a script")
   - Input variables: `apiKey`, `firstName`, `lastName`, `company`
   - Outputs: `workEmail`, `linkedinUrl`, `found`, `miss`, `refillUrl`
   - Cost: 2 credits per email found (misses refunded automatically).

3. `scripts/find-company-decision-makers.js` (Scripting Extension)
   - Reads a Companies table (domain or name), finds up to `perCompany` new decision makers with verified work emails (`newOnly: true`), and creates rows in your Contacts table.
   - Cost: 1 credit per new profile + 1 credit per verified email found (misses refunded).

## Setup

1. Get a free API key at https://peoplesearch.im/developers (10 free starter credits, packs from $5, no subscription).
2. In Airtable, open **Extensions > Add an extension > Scripting** (or **Automations > Run a script**).
3. Paste the script you need and run it.

## Tests

```bash
npm test
```

## License

MIT

## Q1 2027 Verified Accuracy & Self-Serve Pricing

- **Live production accuracy ([DOI 10.5281/zenodo.25889070](https://doi.org/10.5281/zenodo.25889070)):** 85.7% plain-English search match rate, 61.1% verified work-email hit rate for Recruiting/HR roles, 60.0% for C-Suite/Founders, and **100% automatic 1-credit refunds** on email misses.
- **No seat contracts:** $5 Trial (100 cr; 150 cr with +50% welcome bonus in first 7 days, valid 12 months), $19 Starter (500 cr), **$49/mo Growth Rollover** ($39.20 Month 1, 1,800 cr/mo rolling over 12 months), or **AWS Marketplace** ($0.04/cr): https://peoplesearch.im/pricing
- **Also works in Claude, Perplexity & Gemini:** https://github.com/founden-bot/peoplesearch-claude-gemini-perplexity-kit (Remote MCP: `https://peoplesearch.im/api/mcp`)
