// Airtable Scripting Extension: Enrich Leads with Verified Work Emails
// Docs: https://peoplesearch.im/developers/airtable
const apiKey = await input.textAsync("PeopleSearch.im API key (sk_sift_...):");
if (!apiKey || !apiKey.trim()) throw new Error("API key is required.");

const table = await input.tableAsync("Select your Leads / Contacts table:");
const firstField = await input.fieldAsync("First Name field:", table);
const lastField = await input.fieldAsync("Last Name field:", table);
const companyField = await input.fieldAsync("Company or Domain field:", table);
const emailField = await input.fieldAsync("Work Email output field:", table);

const query = await table.selectRecordsAsync({
  fields: [firstField, lastField, companyField, emailField],
});

const updates = [];
let found = 0;
let missed = 0;

for (const record of query.records) {
  if (record.getCellValueAsString(emailField).trim()) continue;
  const firstname = record.getCellValueAsString(firstField).trim();
  const lastname = record.getCellValueAsString(lastField).trim();
  const domainOrCompany = record.getCellValueAsString(companyField).trim();
  if (!firstname || !lastname || !domainOrCompany) continue;

  const res = await fetch("https://peoplesearch.im/api/v1/tools", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey.trim()}`,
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
    output.markdown(`**Out of credits.** Top up at ${data.topUpUrl || "https://peoplesearch.im/pricing"} and re-run (already enriched rows are skipped).`);
    break;
  }
  if (!res.ok) {
    output.text(`Skipped ${firstname} ${lastname}: HTTP ${res.status}`);
    continue;
  }

  const email = data.result?.profile?.email || "";
  if (data.result?.found && email) {
    updates.push({ id: record.id, fields: { [emailField.id]: email } });
    found++;
  } else {
    missed++;
  }
}

for (let i = 0; i < updates.length; i += 50) {
  await table.updateRecordsAsync(updates.slice(i, i + 50));
}

output.markdown(`Done. Found **${found}** verified work emails (${missed} misses refunded automatically).`);
