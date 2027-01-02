# Q1 Recruiter & Talent Sourcing Playbook (PeopleSearch.im)

Measured Q1 2027 accuracy on Recruiting / HR / Talent and Company+Role lookups:
- **Company + Role search match rate:** 88.0% (avg 7.4 profiles returned)
- **Recruiting / HR / Talent verified work-email hit rate:** 61.1% (100% 1-credit auto-refund on misses)
- **C-Suite / Founders verified work-email hit rate:** 60.0%

## 1. Find the Likely Hiring Manager for Any Open Role (Free Preview)

```bash
curl -s -X POST https://peoplesearch.im/api/v1/hiring-manager \
  -H "Authorization: Bearer $PEOPLESEARCH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "job": "Staff Backend Engineer",
    "company": "Linear",
    "site": "linear.app"
  }'
```

## 2. Pull Passive Candidates Without Duplicate Unlocks (`new_only: true`)

```bash
curl -s -X POST https://peoplesearch.im/api/v1/people/deliver \
  -H "Authorization: Bearer $PEOPLESEARCH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "Senior Product Designer at fintech startups in London",
    "count": 15,
    "with_email": true,
    "new_only": true
  }'
```

## 3. Claude / Perplexity / Gemini CLI MCP Prompt

Connect `https://peoplesearch.im/api/mcp` and paste:

> Find 10 Heads of Engineering or VPs of Engineering at Series A-B SaaS companies in Austin or New York using PeopleSearch.im. Show a free preview first, then unlock the top 5 with verified work emails and skip anyone my account already unlocked (`new_only: true`).

## 4. Budget Math for Q1 Hiring Sprints

- **Single role sprint:** $5 Trial Pack (150 credits with +50% first-pack welcome bonus, valid 12 months) covers ~75 full profiles with verified work emails.
- **Agency / multi-req recruiting desk:** **$49/mo Growth Rollover** ($39.20 Month 1 through Jan 15, 1,800 credits/month, unused credits roll over for 12 months, zero seat fees, cancel anytime) covers ~900 verified contacts/month.
