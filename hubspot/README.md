# PeopleSearch.im for HubSpot

Ready-to-paste HubSpot Operations Hub Custom Code workflow actions (Node.js 20, zero external dependencies) for finding verified work emails, verifying addresses before sequences, and discovering decision makers at target HubSpot companies.

Full setup guide: https://peoplesearch.im/developers/hubspot

## Actions included

1. `actions/find-contact-work-email.js` (Contact workflow)
   - Inputs: `firstname`, `lastname`, `company`, `website` (optional)
   - Outputs: `work_email`, `email_certainty`, `linkedin_url`, `found`, `miss`, `credits_remaining`, `refill_url`
   - Cost: 2 credits per verified email found (automatically refunded when none is found)

2. `actions/verify-contact-email.js` (Contact workflow)
   - Inputs: `email`
   - Outputs: `deliverable`, `email_status`, `found`, `credits_remaining`, `refill_url`
   - Cost: 1 credit per check

3. `actions/find-company-decision-makers.js` (Company workflow)
   - Inputs: `domain`, `name`, `hs_object_id`
   - Secrets: `PEOPLESEARCH_API_KEY` (required), `HUBSPOT_PRIVATE_APP_TOKEN` (optional, creates & associates HubSpot Contacts automatically)
   - Outputs: `contacts_found`, `contacts_created`, `contacts_json`, `credits_remaining`, `refill_url`
   - Cost: 1 credit per new profile + 1 credit per verified email found (misses refunded; `newOnly: true` avoids unlocking duplicates)

## Setup

1. Create a free PeopleSearch.im account and API key at https://peoplesearch.im/developers (10 free starter credits, one-time packs from $5, no subscription).
2. In HubSpot, open **Automation > Workflows** and add a **Custom Code** action (Node.js 20).
3. Add a secret named `PEOPLESEARCH_API_KEY` with your `sk_sift_...` key.
4. Paste the action file you want and define its outputs in HubSpot's Data outputs panel.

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
