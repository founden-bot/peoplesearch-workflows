// Windmill TypeScript (Bun) script: Find verified work email
// Resource type: peoplesearch = { api_key: string }
type Peoplesearch = { api_key: string };

export async function main(
  peoplesearch: Peoplesearch,
  firstname: string,
  lastname: string,
  domain_or_company: string,
) {
  const apiKey = (peoplesearch?.api_key || "").trim();
  if (!apiKey) throw new Error("Missing peoplesearch.api_key resource field");

  const fn = (firstname || "").trim();
  const ln = (lastname || "").trim();
  const co = (domain_or_company || "").trim();
  if (!fn || !ln || !co) {
    return { found: false, miss: "missing_inputs", email: null, linkedin_url: null };
  }

  const res = await fetch("https://peoplesearch.im/api/v1/tools", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "User-Agent": "peoplesearch-windmill",
    },
    body: JSON.stringify({
      tool: "work-email-finder",
      input: { firstname: fn, lastname: ln, domainOrCompany: co },
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (res.status === 402) {
    return {
      found: false,
      miss: "out_of_credits",
      email: null,
      refill_url: data.topUpUrl || "https://peoplesearch.im/pricing",
    };
  }
  if (!res.ok) throw new Error(data.error || `PeopleSearch HTTP ${res.status}`);

  const profile = data.result?.profile || {};
  return {
    found: Boolean(data.result?.found),
    miss: data.result?.miss || null,
    email: profile.email || null,
    email_certainty: profile.emailCertainty || null,
    linkedin_url: profile.linkedinUrl || null,
    credits_remaining: typeof data.balance === "number" ? data.balance : null,
    refill_url: data.topUpUrl || null,
  };
}
