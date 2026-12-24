// HubSpot Operations Hub Custom Code action (Node.js 20, zero dependencies)
// Secrets: PEOPLESEARCH_API_KEY (required), HUBSPOT_PRIVATE_APP_TOKEN (optional, to create & associate Contacts)
const TARGET_ROLES = "VP of Sales, Head of Sales, or Founder";
const MAX_CONTACTS = 3;

exports.main = async (event, callback) => {
  const apiKey = process.env.PEOPLESEARCH_API_KEY;
  if (!apiKey) throw new Error("Missing PEOPLESEARCH_API_KEY secret");

  const domain = (event.inputFields.domain || "").trim();
  const companyName = (event.inputFields.name || "").trim();
  const companyId = event.inputFields.hs_object_id;
  if (!domain && !companyName) {
    return callback({ outputFields: { contacts_found: 0, contacts_created: 0, contacts_json: "[]" } });
  }

  const res = await fetch("https://peoplesearch.im/api/v1/deliver", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "User-Agent": "peoplesearch-hubspot",
    },
    body: JSON.stringify({
      query: `${TARGET_ROLES} at ${domain || companyName}`,
      ...(domain ? { filters: { company_domains: [domain] } } : {}),
      count: MAX_CONTACTS,
      withEmail: true,
      newOnly: true,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (res.status === 402) {
    return callback({
      outputFields: {
        contacts_found: 0,
        contacts_created: 0,
        contacts_json: "[]",
        refill_url: data.topUpUrl || "https://peoplesearch.im/pricing",
      },
    });
  }
  if (!res.ok) throw new Error(data.error || `PeopleSearch HTTP ${res.status}`);

  const people = (data.profiles || []).map((row) => row.profile).filter(Boolean);
  let created = 0;
  const hsToken = process.env.HUBSPOT_PRIVATE_APP_TOKEN;
  if (hsToken && people.length) {
    for (const p of people) {
      if (!p.email) continue;
      const parts = String(p.name || "").trim().split(/\s+/);
      const createRes = await fetch("https://api.hubapi.com/crm/v3/objects/contacts", {
        method: "POST",
        headers: { Authorization: `Bearer ${hsToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          properties: {
            email: p.email,
            firstname: parts[0] || "",
            lastname: parts.slice(1).join(" "),
            jobtitle: p.title || "",
            company: p.company || companyName,
          },
          ...(companyId ? {
            associations: [{
              to: { id: String(companyId) },
              types: [{ associationCategory: "HUBSPOT_DEFINED", associationTypeId: 279 }],
            }],
          } : {}),
        }),
      });
      if (createRes.ok) created++;
    }
  }

  callback({
    outputFields: {
      contacts_found: people.length,
      contacts_created: created,
      contacts_json: JSON.stringify(people.map((p) => ({
        name: p.name, title: p.title, email: p.email || null, linkedinUrl: p.linkedinUrl || null,
      }))),
      credits_remaining: typeof data.balance === "number" ? data.balance : "",
      refill_url: data.topUpUrl || "",
    },
  });
};
