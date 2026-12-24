// HubSpot Operations Hub Custom Code action (Node.js 20, zero dependencies)
// Secret required in action settings: PEOPLESEARCH_API_KEY
exports.main = async (event, callback) => {
  const apiKey = process.env.PEOPLESEARCH_API_KEY;
  if (!apiKey) throw new Error("Missing PEOPLESEARCH_API_KEY secret");

  const firstname = (event.inputFields.firstname || "").trim();
  const lastname = (event.inputFields.lastname || "").trim();
  const domainOrCompany = (event.inputFields.website || event.inputFields.company || "").trim();
  if (!firstname || !lastname || !domainOrCompany) {
    return callback({ outputFields: { found: false, miss: "missing_inputs", work_email: "" } });
  }

  const res = await fetch("https://peoplesearch.im/api/v1/tools", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "User-Agent": "peoplesearch-hubspot",
    },
    body: JSON.stringify({
      tool: "work-email-finder",
      input: { firstname, lastname, domainOrCompany },
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (res.status === 402) {
    return callback({
      outputFields: {
        found: false,
        miss: "out_of_credits",
        work_email: "",
        refill_url: data.topUpUrl || "https://peoplesearch.im/pricing",
      },
    });
  }
  if (!res.ok) throw new Error(data.error || `PeopleSearch HTTP ${res.status}`);

  const profile = data.result?.profile || {};
  callback({
    outputFields: {
      found: Boolean(data.result?.found),
      miss: data.result?.miss || "",
      work_email: profile.email || "",
      email_certainty: profile.emailCertainty || "",
      linkedin_url: profile.linkedinUrl || "",
      credits_remaining: typeof data.balance === "number" ? data.balance : "",
      refill_url: data.topUpUrl || "",
    },
  });
};
