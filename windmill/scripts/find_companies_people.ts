/**
 * Windmill script: find the same role across up to 25 company domains in a single PeopleSearch.im call.
 * Costs 1 credit per person unlocked + 1 per verified email found (0 credits for empty companies, automatic refund on email misses).
 */
export type Peoplesearch = { api_key: string };

export async function main(
  peoplesearch: Peoplesearch,
  companies: string[],
  who = "VP of Sales or Head of Recruiting",
  per_company = 2,
  with_email = true,
) {
  const list = (companies || []).map((c) => String(c || "").trim()).filter(Boolean).slice(0, 25);
  if (list.length === 0) throw new Error("Provide 1 to 25 company domains or names.");
  const res = await fetch("https://peoplesearch.im/api/v1/companies/people", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${peoplesearch.api_key}`,
      "Content-Type": "application/json",
      "User-Agent": "peoplesearch-windmill/1.0.0",
    },
    body: JSON.stringify({ companies: list, who, perCompany: per_company, withEmail: with_email }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `PeopleSearch.im HTTP ${res.status}`);
  return data;
}
