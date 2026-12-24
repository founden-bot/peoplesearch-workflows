// Airtable Automation ("Run a script" action)
// Configure Input variables on the left panel: apiKey, firstName, lastName, company
const cfg = input.config();
const apiKey = String(cfg.apiKey || "").trim();
const firstname = String(cfg.firstName || "").trim();
const lastname = String(cfg.lastName || "").trim();
const domainOrCompany = String(cfg.company || "").trim();

if (!apiKey || !firstname || !lastname || !domainOrCompany) {
  output.set("found", false);
  output.set("miss", "missing_inputs");
  output.set("workEmail", "");
  output.set("linkedinUrl", "");
  output.set("refillUrl", "");
} else {
  const res = await fetch("https://peoplesearch.im/api/v1/tools", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "User-Agent": "peoplesearch-airtable",
    },
    body: JSON.stringify({
      tool: "work-email-finder",
      input: { firstname, lastname, domainOrCompany },
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (res.status === 402) {
    output.set("found", false);
    output.set("miss", "out_of_credits");
    output.set("workEmail", "");
    output.set("linkedinUrl", "");
    output.set("refillUrl", data.topUpUrl || "https://peoplesearch.im/pricing");
  } else if (!res.ok) {
    throw new Error(data.error || `PeopleSearch HTTP ${res.status}`);
  } else {
    const profile = data.result?.profile || {};
    output.set("found", Boolean(data.result?.found));
    output.set("miss", data.result?.miss || "");
    output.set("workEmail", profile.email || "");
    output.set("linkedinUrl", profile.linkedinUrl || "");
    output.set("refillUrl", data.topUpUrl || "");
  }
}
