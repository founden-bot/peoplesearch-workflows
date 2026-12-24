// HubSpot Operations Hub Custom Code action (Node.js 20, zero dependencies)
// Secret required in action settings: PEOPLESEARCH_API_KEY
exports.main = async (event, callback) => {
  const apiKey = process.env.PEOPLESEARCH_API_KEY;
  if (!apiKey) throw new Error("Missing PEOPLESEARCH_API_KEY secret");

  const email = (event.inputFields.email || "").trim();
  if (!email) {
    return callback({ outputFields: { deliverable: false, email_status: "missing_email", found: false } });
  }

  const res = await fetch("https://peoplesearch.im/api/v1/tools", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "User-Agent": "peoplesearch-hubspot",
    },
    body: JSON.stringify({ tool: "email-verifier", input: { email } }),
  });

  const data = await res.json().catch(() => ({}));
  if (res.status === 402) {
    return callback({
      outputFields: {
        deliverable: false,
        email_status: "out_of_credits",
        found: false,
        refill_url: data.topUpUrl || "https://peoplesearch.im/pricing",
      },
    });
  }
  if (!res.ok) throw new Error(data.error || `PeopleSearch HTTP ${res.status}`);

  const status = String(data.result?.status || data.result?.detail || "").toLowerCase();
  const deliverable = Boolean(data.result?.found) && (status.includes("deliverable") || status === "ok" || status === "valid");
  callback({
    outputFields: {
      deliverable,
      email_status: status || (data.result?.found ? "checked" : "unknown"),
      found: Boolean(data.result?.found),
      credits_remaining: typeof data.balance === "number" ? data.balance : "",
      refill_url: data.topUpUrl || "",
    },
  });
};
