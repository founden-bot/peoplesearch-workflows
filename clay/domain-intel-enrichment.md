# Clay HTTP API Enrichment: Live Company & Domain Intelligence (24/7)

Enrich any table of company domains in Clay with live website emails, phone numbers, social links, tech stack, RDAP/WHOIS age, MX/SPF/DMARC mail provider, open ATS jobs, and EU Impressum directors (1 credit per domain; one-time packs from $5 for 100-150 credits at https://peoplesearch.im/pricing).

## Clay HTTP API Column Setup

- **Method:** `GET`
- **Endpoint:** `https://peoplesearch.im/api/v1/tools/company-intel?domain={{Domain}}`
- **Headers:**
  - `Authorization`: `Bearer sk_sift_YOUR_API_KEY` (get 10 free credits at https://peoplesearch.im/developers)

## Single-Purpose Endpoints (1 credit each, refunded if nothing found)

| Endpoint | What it returns |
| --- | --- |
| `GET /api/v1/tools/company-intel?domain={{Domain}}` | All-in-one dossier: contacts, tech stack, WHOIS/age, MX/SPF/DMARC, jobs & directors |
| `GET /api/v1/tools/domain-whois?domain={{Domain}}` | Authoritative RDAP/WHOIS registrar, creation date, age in years, expiry, DNSSEC |
| `GET /api/v1/tools/website-contacts?domain={{Domain}}` | Live emails (incl. Cloudflare-decoded), E.164 phones, LinkedIn/X/GitHub links |
| `GET /api/v1/tools/tech-stack?domain={{Domain}}` | CMS, ecommerce, analytics, CRM, payments, CDN/hosting & JS frameworks |
| `GET /api/v1/tools/email-provider?domain={{Domain}}` | Google Workspace, Microsoft 365, Mimecast/Proofpoint gateway, SPF senders & DMARC |
| `GET /api/v1/tools/company-jobs?domain={{Domain}}` | Open roles from Greenhouse, Lever, Ashby, Workable, Recruitee & SmartRecruiters |
| `GET /api/v1/tools/impressum-lookup?domain={{Domain}}` | EU/DACH legal entity, managing directors, HRB register & VAT ID |
