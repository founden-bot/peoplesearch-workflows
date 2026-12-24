# PeopleSearch.im for Raycast

Search B2B professionals in plain English, reveal LinkedIn profiles, find live-verified work emails, and verify deliverability straight from Raycast.

Setup guide: https://peoplesearch.im/developers/raycast

## Commands

- **Search People** - Free plain-English people search preview; press Enter on any match to unlock the full profile and live-verified work email (copied straight to your clipboard).
- **Find Work Email** - Enter First Name, Last Name, and Company/Domain to find and copy their live-verified work email (2 credits, refunded automatically if none is found).
- **Verify Email Address** - Run a live mail-server deliverability check (1 credit).

## Setup

1. Create a free PeopleSearch.im account and API key at https://peoplesearch.im/developers (10 free starter credits, one-time packs from $5, no subscription).
2. Install from source today (`git clone https://github.com/founden-bot/peoplesearch-workflows && cd peoplesearch-workflows/raycast && npm install && npm run dev`) or from the Raycast Store once listed.
3. Paste your `sk_sift_...` API key in the extension's Preferences.

## Tests

```bash
npm test
```

## License

MIT
