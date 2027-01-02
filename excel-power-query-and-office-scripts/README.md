# PeopleSearch.im for Microsoft Excel (Power Query M + Office Scripts)

Enrich account lists and recruiting pipelines with live SMTP-verified work emails and hiring managers directly inside Microsoft Excel (Desktop and Web) in 60 seconds, with zero AppSource add-on approval and zero annual seat subscription.

- **5 free verified work emails on signup**: [Create your API key](https://peoplesearch.im/login?mode=signup&next=/developers#api-keys)
- **Pay-as-you-go credit packs from $5** ([peoplesearch.im/pricing](https://peoplesearch.im/pricing)), valid 12 months, automatic refunds on misses (0 credits charged when no email is found)
- **Q1 2027 verified accuracy**: 85.7% match rate, 61.1% Recruiting/HR verified email hit rate, 60.0% C-suite verified email hit rate

## Option 1: Excel Desktop (Power Query M)

1. Create an Excel Table named `Accounts` with columns `Company` and `Role`.
2. Open **Data -> Get Data -> From Other Sources -> Blank Query -> Advanced Editor**.
3. Paste [`PowerQuery_EnrichAccounts.pq`](./PowerQuery_EnrichAccounts.pq), insert your `PEOPLESEARCH_API_KEY`, and click **Done -> Close & Load**.

## Option 2: Microsoft 365 Excel Web & Desktop (Office Scripts)

1. Put `Company` in Column A and `Target Role` in Column B (starting on row 2).
2. Open **Automate -> New Script**, paste [`OfficeScript_EnrichRows.ts`](./OfficeScript_EnrichRows.ts), and press **Run** with your API key.
3. Rows are batched up to 25 companies per API call into Columns C through G (`Name`, `Title`, `Verified Work Email`, `LinkedIn URL`, `Status`), skipping any row that already has an email.

## Also Available

- **Google Sheets (Copy-Paste Apps Script)**: [`google-sheets-apps-script/`](../google-sheets-apps-script/)
- **Go SDK & CLI (`pkg.go.dev`)**: `go get github.com/founden-bot/peoplesearch-go@v1.0.0`
- **Hosted OAuth 2.1 Remote MCP Server**: `https://peoplesearch.im/api/mcp` ([peoplesearch.im/mcp](https://peoplesearch.im/mcp))
