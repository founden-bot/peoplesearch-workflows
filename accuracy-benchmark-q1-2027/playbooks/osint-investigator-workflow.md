# OSINT & Due-Diligence Investigator Playbook (PeopleSearch.im)

Measured Q1 2027 accuracy on investigator and direct lookups:
- **Person-name lookup match rate:** 80.1% (avg 6.8 candidate profiles returned)
- **Company + role leadership mapping match rate:** 88.0%
- **C-Suite / Founders / Owners verified work-email hit rate:** 60.0%
- **Finance / Operations / Legal / Compliance verified work-email hit rate:** 55.0%

## 1. Cross-Check Leadership Across Multiple Entity Domains (Up to 25 Domains / Call)

```bash
curl -s -X POST https://peoplesearch.im/api/v1/companies/people \
  -H "Authorization: Bearer $PEOPLESEARCH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "companies": ["stripe.com", "mercury.com", "ramp.com"],
    "who": "Chief Compliance Officer, General Counsel, or VP Legal",
    "per_company": 2,
    "with_email": true
  }'
```

Companies where no matching officer is found cost **0 credits**.

## 2. Verify a Corporate Email & Domain Posture Before Outreach or Escalation

```bash
curl -s -X POST https://peoplesearch.im/api/v1/emails/verify \
  -H "Authorization: Bearer $PEOPLESEARCH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"email": "legal@example.com"}'
```

## 3. Enrich a Known LinkedIn Profile URL (Proxycurl-Compatible Format)

```bash
curl -s -X POST https://peoplesearch.im/api/v1/people/linkedin \
  -H "Authorization: Bearer $PEOPLESEARCH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.linkedin.com/in/example-profile"}'
```

## 4. Direct Pay-Per-Call Without Account Registration (HTTP 402)

Autonomous investigative agents can call 16 live endpoints directly via HTTP 402 (Base USDC x402 or Stripe MPP): see `https://peoplesearch.im/.well-known/x402.json`.
