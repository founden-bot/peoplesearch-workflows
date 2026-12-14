#!/usr/bin/env node
/**
 * Pipe any Apify Store dataset (Google Maps Scraper, Tech Stack Detector, LinkedIn Jobs)
 * straight into PeopleSearch.im live verified work email + domain intelligence API.
 *
 * Usage:
 *   export APIFY_TOKEN="..."
 *   export PEOPLESEARCH_API_KEY="sk_sift_..."  # Prepaid packs $19-$299: https://peoplesearch.im/pricing
 *   node apify-dataset-to-verified-emails.mjs <APIFY_DATASET_ID>
 */
const datasetId = process.argv[2];
const apifyToken = process.env.APIFY_TOKEN;
const psKey = process.env.PEOPLESEARCH_API_KEY;
if (!datasetId || !apifyToken || !psKey) {
  console.error("Usage: APIFY_TOKEN=... PEOPLESEARCH_API_KEY=... node apify-dataset-to-verified-emails.mjs <DATASET_ID>");
  process.exit(1);
}
const items = await (await fetch(`https://api.apify.com/v2/datasets/${datasetId}/items?clean=true&limit=25`, {
  headers: { Authorization: `Bearer ${apifyToken}` },
})).json();
for (const row of items) {
  const domain = row.domain || row.website || row.companyWebsite;
  if (!domain) continue;
  const intel = await (await fetch(`https://peoplesearch.im/api/v1/tools/company-intel?domain=${encodeURIComponent(domain)}`, {
    headers: { Authorization: `Bearer ${psKey}` },
  })).json();
  console.log(JSON.stringify({ domain, intel: intel.summary || intel }));
}
