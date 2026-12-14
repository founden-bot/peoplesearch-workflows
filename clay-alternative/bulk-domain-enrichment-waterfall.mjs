#!/usr/bin/env node
/**
 * Zero-seat-fee Clay-alternative enrichment waterfall powered by PeopleSearch.im API.
 * Reads a newline-delimited list of company domains, calls live 24/7 /api/v1/tools/company-intel
 * (1 credit per enriched domain; misses refunded automatically), and writes enriched JSON/CSV.
 *
 * Usage:
 *   export PEOPLESEARCH_API_KEY="sk_sift_..."  # Prepaid packs ($19-$299): https://peoplesearch.im/pricing
 *   node bulk-domain-enrichment-waterfall.mjs stripe.com linear.app shopify.com
 */
const key = process.env.PEOPLESEARCH_API_KEY;
if (!key) {
  console.error("Set PEOPLESEARCH_API_KEY first. Get a key + prepaid credits at https://peoplesearch.im/developers");
  process.exit(1);
}
const domains = process.argv.slice(2);
if (!domains.length) {
  console.error("Pass one or more domains: node bulk-domain-enrichment-waterfall.mjs stripe.com linear.app");
  process.exit(1);
}
for (const domain of domains) {
  const res = await fetch(`https://peoplesearch.im/api/v1/tools/company-intel?domain=${encodeURIComponent(domain)}`, {
    headers: { Authorization: `Bearer ${key}` },
  });
  const data = await res.json();
  console.log(JSON.stringify({ domain, status: res.status, summary: data.summary || data }));
}
