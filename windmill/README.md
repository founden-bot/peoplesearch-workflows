# PeopleSearch.im for Windmill

Zero-dependency Windmill TypeScript (Bun) scripts and Resource Type schema for finding verified work emails, verifying email deliverability, and discovering decision makers at target company domains.

Full setup guide: https://peoplesearch.im/developers/windmill

## Included

- `resource-type.json` - Windmill `peoplesearch` Resource Type schema (`{ api_key }` password field)
- `scripts/find_work_email.ts` - Find & live-verify a work email (2 credits, refunded on miss)
- `scripts/verify_email.ts` - Live mail-server verification (1 credit)
- `scripts/find_company_decision_makers.ts` - Pull up to N new decision makers per domain with verified work emails (`newOnly: true`)

## Tests

```bash
npm test
```

## License

MIT
