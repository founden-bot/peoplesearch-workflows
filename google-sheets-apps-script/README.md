# PeopleSearch.im for Google Sheets (Copy-Paste Apps Script)

Find hiring managers, B2B decision makers, live ATS openings, and live SMTP-verified work emails directly inside Google Sheets in 60 seconds. No Workspace Marketplace approval, no Chrome extension, and no annual seat subscription.

- **5 free verified work emails on signup** ([create an API key](https://peoplesearch.im/login?mode=signup&next=/developers#api-keys))
- **Pay-as-you-go credit packs from $5** ([pricing](https://peoplesearch.im/pricing)), valid for 12 months
- **0 credits charged on misses** (71,035 misses refunded automatically in production; Q1 2027 measured hit rates: 85.7% match, 61.1% Recruiting/HR verified email, 60.0% C-suite verified email)
- **Built-in recalculation cache (6h) + row skip guard** so Google Sheets refreshes never double-charge your balance

## 60-Second Setup

1. Create a free API key at [peoplesearch.im/login?mode=signup&next=/developers#api-keys](https://peoplesearch.im/login?mode=signup&next=/developers#api-keys).
2. Open any Google Sheet and click **Extensions -> Apps Script**.
3. Replace the default code in `Code.gs` with [Code.gs](./Code.gs) and press **Save**.
4. Reload your Google Sheet, click the new **PeopleSearch** menu at the top, and select **Set API Key**.

## Custom Spreadsheet Formulas

| Formula | What it does |
| --- | --- |
| `=PEOPLESEARCH_HIRING_MANAGER("stripe.com", "Staff Backend Engineer")` | Free preview of the most likely hiring manager(s) for an open role |
| `=PEOPLESEARCH_DECISION_MAKERS("linear.app", "VP Sales", 2)` | Spills `[Name, Title, Verified Work Email, LinkedIn URL]` |
| `=PEOPLESEARCH_NEW_LEADERS("VP Marketing at B2B SaaS in US", 10, 6)` | Finds leaders <=6 months in role (`newOnly: true`) |
| `=PEOPLESEARCH_EMAIL("Jane", "Doe", "stripe.com")` | Finds and live SMTP-verifies one work email (`0` credits on miss) |
| `=PEOPLESEARCH_VERIFY_EMAIL("jane@stripe.com")` | Live SMTP deliverability check |
| `=PEOPLESEARCH_COMPANY_JOBS("linear.app")` | Pulls live Greenhouse, Lever, Ashby, and Workday openings |
| `=PEOPLESEARCH_CREDITS()` | Shows your current credit balance |

## 1-Click Bulk Enrich Menu

Import any of the starter CSVs in [`templates/`](./templates/) (or use your own sheet):

1. Put Company domain/name in Column A and Target Role in Column B.
2. Highlight the rows you want enriched.
3. Click **PeopleSearch -> Bulk Enrich Selected Rows**.

Rows are batched up to 25 companies per API call into Columns C through G (`Name`, `Title`, `Verified Work Email`, `LinkedIn URL`, `Status`). Rows that already have an email in Column E are skipped automatically.

## Starter CSV Templates

- [`templates/recruiting-hiring-managers.csv`](./templates/recruiting-hiring-managers.csv): Recruiting & hiring-manager lookup sheet
- [`templates/q1-outbound-accounts.csv`](./templates/q1-outbound-accounts.csv): Account-based Q1 B2B decision-maker enrichment sheet
- [`templates/email-finder-waterfall.csv`](./templates/email-finder-waterfall.csv): Name + domain email finder and live SMTP verifier sheet

## Install as an AI Agent Skill (`skills.sh`)

```bash
npx skills add founden-bot/peoplesearch-claude-gemini-perplexity-kit --skill peoplesearch-google-sheets
```

## Also Available

- **Go SDK & CLI (`pkg.go.dev`)**: `go get github.com/founden-bot/peoplesearch-go@v1.0.0`
- **Homebrew CLI (macOS / Linux)**: `brew install founden-bot/tap/peoplesearch`
- **Hosted OAuth 2.1 Remote MCP Server**: `https://peoplesearch.im/api/mcp` ([peoplesearch.im/mcp](https://peoplesearch.im/mcp))

## License

MIT License. Built by O-mega Enterprise, Inc.
