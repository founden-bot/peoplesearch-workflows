# Zapier Recipe: 24/7 Company & Domain Intelligence

Use Zapier Webhooks (GET) or the PeopleSearch.im Zapier app with your API key to enrich every inbound signup or CRM domain automatically.

## Step 1: Trigger
- New HubSpot Contact / New Typeform Entry / New Google Sheet Row (with a company domain or work email).

## Step 2: Webhooks by Zapier (GET)
- **URL:** `https://peoplesearch.im/api/v1/tools/company-intel`
- **Query String Params:** `domain` = `{{Company Domain}}`
- **Headers:** `Authorization` = `Bearer sk_sift_YOUR_API_KEY`

## What it returns (1 credit per enriched domain; misses refunded)
- Live website contact emails, E.164 phones, and social profiles
- 270+ detected technologies (CMS, CRM, analytics, payments, hosting)
- Mail host (Google Workspace / Microsoft 365), SPF, and DMARC policy
- Authoritative RDAP/WHOIS creation date, domain age, and registrar
- Open ATS job postings (Greenhouse, Lever, Ashby, Workable, Personio)

Get your API key and prepaid credits ($19 to $299, valid for 12 months): https://peoplesearch.im/developers
