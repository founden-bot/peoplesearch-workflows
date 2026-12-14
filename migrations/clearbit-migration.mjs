// Drop-in replacement for Clearbit /v2/companies/find
const domain = process.argv[2] || "linear.app";
const headers = { Authorization: `Bearer ${process.env.PEOPLESEARCH_API_KEY || ""}` };
const res = await fetch(`https://peoplesearch.im/api/v1/tools/company-intel?domain=${encodeURIComponent(domain)}`, { headers });
console.log(JSON.stringify(await res.json(), null, 2));
