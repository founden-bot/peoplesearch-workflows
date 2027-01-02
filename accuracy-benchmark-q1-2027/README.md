# PeopleSearch.im Live B2B People-Finding & Work-Email Accuracy Benchmark (Q1 2027)

Measured, production-traffic accuracy dataset and reproducible field playbooks for **Q1 recruiters**, **OSINT / due-diligence investigators**, and **B2B researchers** evaluating plain-English people search and live SMTP-verified work-email lookup.

- **Measured window:** Rolling 30-day external production traffic ending **2 January 2027** (internal and test accounts excluded)
- **Privacy guarantee:** Aggregated counts and rates only. Zero personal names, zero email addresses, zero customer identifiers.
- **Zero-risk email pricing:** Every work-email lookup that returns `not_found` automatically refunds 1 credit (`0` net credits charged on email misses; **71,035 automatic miss refunds** issued all-time).
- **Primary endpoints:** [peoplesearch.im](https://peoplesearch.im) | [Pricing ($5 Trial & $49/mo Rollover)](https://peoplesearch.im/pricing) | [REST API Docs](https://peoplesearch.im/developers) | [Remote MCP Server](https://peoplesearch.im/mcp) | [OpenAPI 3.1](https://peoplesearch.im/openapi.json) | [Zenodo DOI 10.5281/zenodo.25887307](https://zenodo.org/records/25887307)

---

## 1. Plain-English People Search Match Rate (`n = 1,000` external searches, 30 days)

| Query Shape | Example Pattern | Searches (30d) | Matched | Match Rate | Avg Profiles Returned |
| :--- | :--- | ---: | ---: | ---: | ---: |
| Industry + Geography + Role | `VP Sales at B2B SaaS companies in New York` | 400 | 356 | **89.0%** | 11.3 |
| Company + Role | `Head of Engineering at stripe.com` | 258 | 227 | **88.0%** | 7.4 |
| Person Name (Investigator / Direct) | Direct name lookup with optional role or location | 342 | 274 | **80.1%** | 6.8 |
| **All External Searches (30d)** | | **1,000** | **857** | **85.7%** | **8.8** |

Machine-readable CSV: [`data/query_match_rates_q1_2027.csv`](data/query_match_rates_q1_2027.csv)

---

## 2. Live Verified Work-Email Hit Rate by Role Family (`n = 953` completed external lookups, 30 days)

Every unlocked profile can optionally trigger a real-time work-email lookup (`+1 credit`). When no verified mailbox is confirmed (`not_found`), that `1 credit` is refunded automatically back to the account balance.

| Role Family | Completed Lookups | Verified Emails Found | Auto-Refunded Misses | Verified Hit Rate | Net Email Credits on Miss |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Recruiting / HR / Talent | 18 | 11 | 7 | **61.1%** | 0 |
| C-Suite / Founders / Owners / Partners | 225 | 135 | 90 | **60.0%** | 0 |
| Finance / Operations / Legal / Compliance | 20 | 11 | 9 | **55.0%** | 0 |
| General B2B Research / Investigators / Other | 515 | 283 | 232 | **55.0%** | 0 |
| Sales / Marketing / Growth | 160 | 64 | 96 | **40.0%** | 0 |
| Engineering / Product | 15 | 5 | 10 | **33.3%** | 0 |
| **All External Lookups (30d)** | **953** | **509** | **444** | **53.4%** | **0** |

Platform cumulative totals (as of 2 Jan 2027): **115,691 searches**, **25,807 verified work emails found**, **71,035 automatic miss refunds issued**.

Machine-readable files: [`data/role_hit_rates_q1_2027.csv`](data/role_hit_rates_q1_2027.csv) | [`data/accuracy_summary_q1_2027.json`](data/accuracy_summary_q1_2027.json)

---

## 3. Effective Cost per Verified Work Email (Q1 2027 Pricing, Zero Seat Fees)

Because email misses refund 1 credit automatically, you only pay 2 credits (1 profile + 1 verified email) when an email is confirmed.

| Plan / Pack | Price | Credits | Validity / Rollover | Cost / Credit | ~Verified Work Emails |
| :--- | :--- | ---: | :--- | ---: | ---: |
| Free Signup | $0 | 10 | Account start | $0.000 | 5 |
| Trial Pack (One-Time, +50% first-pack bonus) | $5 | 150 | 12 months | $0.033 | ~75 |
| Starter Pack (One-Time) | $19 | 500 | 12 months | $0.038 | ~250 |
| Starter Monthly Rollover | $19/mo (**$15.20 mo 1** through Jan 15) | 600/mo | Rolls over 12 months | $0.025 (mo 1) | ~300/mo |
| **Growth Monthly Rollover (Most Popular)** | **$49/mo ($39.20 mo 1 through Jan 15)** | **1,800/mo** | **Rolls over 12 months** | **$0.022 (mo 1)** | **~900/mo** |
| Agency Monthly Rollover | $149/mo (**$119.20 mo 1** through Jan 15) | 6,000/mo | Rolls over 12 months | $0.020 (mo 1) | ~3,000/mo |
| AWS Marketplace (Enterprise Metered) | $0.04/credit | Usage-based | Consolidated AWS bill | $0.040 | Usage-based |

No annual seat contracts. Cancel monthly rollover plans in 1 click.

---

## 4. Field Playbooks (Copy-Paste Ready)

- **Q1 Recruiters & Talent Sourcers:** [`playbooks/q1-recruiter-workflow.md`](playbooks/q1-recruiter-workflow.md) (Hiring manager lookup, passive candidate sourcing, deduplicated weekly runs with `new_only: true`)
- **OSINT & Due-Diligence Investigators:** [`playbooks/osint-investigator-workflow.md`](playbooks/osint-investigator-workflow.md) (Person-name verification, company-domain leadership mapping, DNS/MX/SPF/DMARC domain checks, Proxycurl-compatible profile enrichment)
- **B2B Researchers & Sales-Ops (Python Batch Script):** [`playbooks/b2b-researcher-batch.py`](playbooks/b2b-researcher-batch.py) (Zero-dependency Python 3.9+ script calling `POST /api/v1/companies/people` up to 25 domains/call with CSV output)

### Quick Connect via Remote MCP (Claude, Perplexity, Cursor, Gemini CLI, ChatGPT)

Remote MCP endpoint (OAuth 2.1 or `Authorization: Bearer sk_sift_...`):
```
https://peoplesearch.im/api/mcp
```

Python SDK:
```bash
pip install peoplesearch
```

Node / TypeScript MCP server:
```bash
npx -y peoplesearch-mcp
```

## License

Aggregated benchmark data and documentation in this repository are released under CC-BY-4.0. Cite as: PeopleSearch.im (2027), *Live B2B People-Finding & Work-Email Accuracy Benchmark (Q1 2027)*.
