// Airtable Scripting Extension: Find Decision Makers for Every Company Row
// Docs: https://peoplesearch.im/developers/airtable
const apiKey = await input.textAsync("PeopleSearch.im API key (sk_sift_...):");
const roles = (await input.textAsync("Target roles (default: VP of Sales, Head of Sales, or Founder):")) || "VP of Sales, Head of Sales, or Founder";
const perCompany = Math.min(20, Math.max(1, Number(await input.textAsync("People per company (1-20, default 3):")) || 3));

const companiesTable = await input.tableAsync("Select your Companies table:");
const domainField = await input.fieldAsync("Company Domain or Name field:", companiesTable);
const contactsTable = await input.tableAsync("Select your Contacts output table:");
const nameField = await input.fieldAsync("Contact Name field:", contactsTable);
const titleField = await input.fieldAsync("Job Title field:", contactsTable);
const emailField = await input.fieldAsync("Work Email field:", contactsTable);
const linkedinField = await input.fieldAsync("LinkedIn URL field:", contactsTable);

const companies = await companiesTable.selectRecordsAsync({ fields: [domainField] });
const toCreate = [];
const notChecked = []; // refused or unreachable: not the same as nobody found

for (const row of companies.records) {
  const company = row.getCellValueAsString(domainField).trim();
  if (!company) continue;
  const isDomain = /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(company);

  const res = await fetch("https://peoplesearch.im/api/v1/deliver", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey.trim()}`,
      "Content-Type": "application/json",
      "User-Agent": "peoplesearch-airtable",
    },
    body: JSON.stringify({
      query: `${roles} at ${company}`,
      ...(isDomain ? { filters: { company_domains: [company.toLowerCase()] } } : {}),
      count: perCompany,
      withEmail: true,
      newOnly: true,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (res.status === 402) {
    output.markdown(`**Out of credits.** Top up at ${data.topUpUrl || "https://peoplesearch.im/pricing"}.`);
    break;
  }
  if (!res.ok) {
    notChecked.push(company);
    output.text(`Not checked: ${company}. ${data.message || `HTTP ${res.status}`}`);
    continue;
  }

  for (const item of data.profiles || []) {
    const p = item.profile || {};
    if (!p.name) continue;
    toCreate.push({
      fields: {
        [nameField.id]: p.name,
        [titleField.id]: p.title || "",
        [emailField.id]: p.email || "",
        [linkedinField.id]: p.linkedinUrl || "",
      },
    });
  }
}

for (let i = 0; i < toCreate.length; i += 50) {
  await contactsTable.createRecordsAsync(toCreate.slice(i, i + 50));
}

output.markdown(`Created **${toCreate.length}** contacts with verified work emails.`);
if (notChecked.length) output.markdown(`**Not checked, nothing charged:** ${notChecked.join(", ")}. Run the script again on a table with only these.`);