// Windmill TypeScript (Bun) script: Find decision makers for target domains
type Peoplesearch = { api_key: string };

export async function main(
  peoplesearch: Peoplesearch,
  domains: string[],
  roles = "VP of Sales, Head of Sales, or Founder",
  per_company = 3,
) {
  const apiKey = (peoplesearch?.api_key || "").trim();
  if (!apiKey) throw new Error("Missing peoplesearch.api_key resource field");

  const count = Math.min(25, Math.max(1, Math.floor(per_company || 3)));
  const contacts: Array<Record<string, unknown>> = [];
  let refill_url: string | null = null;
  let balance: number | null = null;

  for (const raw of domains || []) {
    const domain = String(raw || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    if (!domain) continue;

    const res = await fetch("https://peoplesearch.im/api/v1/deliver", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "User-Agent": "peoplesearch-windmill",
      },
      body: JSON.stringify({
        query: `${roles} at ${domain}`,
        filters: { company_domains: [domain] },
        count,
        withEmail: true,
        newOnly: true,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (res.status === 402) {
      refill_url = data.topUpUrl || "https://peoplesearch.im/pricing";
      break;
    }
    if (!res.ok) throw new Error(data.error || `PeopleSearch HTTP ${res.status}`);
    if (typeof data.balance === "number") balance = data.balance;

    for (const row of data.profiles || []) {
      const p = row.profile || {};
      contacts.push({
        domain,
        name: p.name || null,
        title: p.title || null,
        company: p.company || null,
        email: p.email || null,
        email_status: p.emailStatus || null,
        linkedin_url: p.linkedinUrl || null,
      });
    }
  }

  return { count: contacts.length, contacts, credits_remaining: balance, refill_url };
}
