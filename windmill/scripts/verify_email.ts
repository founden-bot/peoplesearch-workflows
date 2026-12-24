// Windmill TypeScript (Bun) script: Verify email deliverability
type Peoplesearch = { api_key: string };

export async function main(peoplesearch: Peoplesearch, email: string) {
  const apiKey = (peoplesearch?.api_key || "").trim();
  if (!apiKey) throw new Error("Missing peoplesearch.api_key resource field");

  const addr = (email || "").trim();
  if (!addr) return { deliverable: false, status: "missing_email", found: false };

  const res = await fetch("https://peoplesearch.im/api/v1/tools", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "User-Agent": "peoplesearch-windmill",
    },
    body: JSON.stringify({ tool: "email-verifier", input: { email: addr } }),
  });

  const data = await res.json().catch(() => ({}));
  if (res.status === 402) {
    return {
      deliverable: false,
      status: "out_of_credits",
      found: false,
      refill_url: data.topUpUrl || "https://peoplesearch.im/pricing",
    };
  }
  if (!res.ok) throw new Error(data.error || `PeopleSearch HTTP ${res.status}`);

  const status = String(data.result?.status || data.result?.detail || "").toLowerCase();
  const deliverable =
    Boolean(data.result?.found) &&
    (status.includes("deliverable") || status === "ok" || status === "valid");

  return {
    deliverable,
    status: status || (data.result?.found ? "checked" : "unknown"),
    found: Boolean(data.result?.found),
    credits_remaining: typeof data.balance === "number" ? data.balance : null,
    refill_url: data.topUpUrl || null,
  };
}
