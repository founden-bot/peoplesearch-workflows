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
