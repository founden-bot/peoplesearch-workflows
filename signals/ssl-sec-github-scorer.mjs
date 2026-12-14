// 4-signal zero-provider B2B account scorer (SSL/CT, GitHub Org, SEC EDGAR, ATS Jobs)
const domain = process.argv[2] || "stripe.com";
const org = process.argv[3] || domain.split(".")[0];
const headers = { Authorization: `Bearer ${process.env.PEOPLESEARCH_API_KEY || ""}` };
const [ssl, github, sec, jobs] = await Promise.all([
  fetch(`https://peoplesearch.im/api/v1/tools/ssl-ct-lookup?domain=${encodeURIComponent(domain)}`, { headers }).then(r => r.json()),
  fetch(`https://peoplesearch.im/api/v1/tools/github-org-signals?domain=${encodeURIComponent(org)}`, { headers }).then(r => r.json()),
  fetch(`https://peoplesearch.im/api/v1/tools/sec-edgar-filings?domain=${encodeURIComponent(org)}`, { headers }).then(r => r.json()),
  fetch(`https://peoplesearch.im/api/v1/tools/company-jobs?domain=${encodeURIComponent(domain)}`, { headers }).then(r => r.json()),
]);
console.log(JSON.stringify({ domain, org, ssl, github, sec, jobs }, null, 2));
