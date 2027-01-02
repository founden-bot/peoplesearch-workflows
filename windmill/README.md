# windmill-peoplesearch

Zero-dependency **Windmill** TypeScript (Bun) scripts and Resource Type schema for [PeopleSearch.im](https://peoplesearch.im): batch up to **25 company domains** in a single call, discover decision makers (`newOnly: true`), find live-verified work emails, and check mail-server deliverability.

Full setup guide: https://peoplesearch.im/developers/windmill

## Install

```bash
npm install windmill-peoplesearch
```

Get a free API key (10 starter credits): https://peoplesearch.im/developers#api-keys

## Included Scripts

- `resource-type.json` - Windmill `peoplesearch` Resource Type schema (`{ api_key }` password field)
- `scripts/find_companies_people.ts` - Batch up to 25 target company domains in one `POST /api/v1/companies/people` call (0 credits for empty domains)
- `scripts/find_company_decision_makers.ts` - Pull up to N new decision makers per domain with verified work emails (`newOnly: true`)
- `scripts/find_work_email.ts` - Find & live-verify a work email (2 credits, refunded automatically on miss)
- `scripts/verify_email.ts` - Live mail-server verification (1 credit)

## Q1 2027 Verified Production Accuracy

Open benchmark dataset: [doi.org/10.5281/zenodo.25889070](https://doi.org/10.5281/zenodo.25889070)

- **85.7%** plain-English search match rate across live queries
- **61.1%** live verified work-email hit rate on Recruiting/HR roles, **60.0%** on C-Suite/Founders
- **100% automatic 1-credit refund** whenever no verified email is found

## Pricing

- One-time packs (valid 12 months): **$5 Trial** (100 cr; 150 cr with +50% new-account bonus in first 7 days), **$19 Starter** (500 cr), **$50 Scale** (1,800 cr)
- Monthly Rollover (20% off Month 1, unused credits roll over 12 months): **$19/mo Starter** ($15.20 mo 1, 600 cr/mo), **$49/mo Growth** ($39.20 mo 1, 1,800 cr/mo)
- AWS Marketplace ($0.04/cr pay-as-you-go on AWS bill): https://peoplesearch.im/developers/aws-marketplace
- Remote MCP (Claude, Perplexity, Gemini, Cursor): `https://peoplesearch.im/api/mcp`

## Tests

```bash
npm test
```

## License

MIT
