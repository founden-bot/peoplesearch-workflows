/**
 * PeopleSearch.im for Microsoft 365 Excel (Office Scripts TypeScript)
 *
 * Setup (60 seconds, zero Microsoft Store approval needed):
 * 1. Open Excel (Web or Desktop) -> Automate tab -> New Script.
 * 2. Paste this file, pass your API key (5 free verified work emails on signup:
 *    https://peoplesearch.im/login?mode=signup&next=/developers#api-keys), and click Run.
 *
 * Expected sheet columns starting at row 2 (row 1 is headers):
 *   Col A: Company domain or name
 *   Col B: Target role (e.g. "VP Sales" or "Head of Recruiting")
 * Writes into Cols C-G (skips any row where Col E already contains an email):
 *   Col C: Name | Col D: Title | Col E: Verified Work Email | Col F: LinkedIn URL | Col G: Status
 */

interface PersonRecord {
  name?: string;
  fullName?: string;
  title?: string;
  headline?: string;
  email?: string;
  workEmail?: string;
  linkedinUrl?: string;
  linkedin_url?: string;
}

interface CompaniesPeopleResponse {
  companies?: Array<{ people?: PersonRecord[] }>;
  error?: string;
  message?: string;
  topUp?: { buyUrl?: string };
}

async function main(
  workbook: ExcelScript.Workbook,
  apiKey: string = "PASTE_PEOPLESEARCH_API_KEY"
) {
  const key = apiKey.trim();
  if (!key || key === "PASTE_PEOPLESEARCH_API_KEY") {
    throw new Error(
      "Pass your PeopleSearch.im API key (5 free verified work emails at https://peoplesearch.im/login?mode=signup&next=/developers#api-keys)."
    );
  }

  const sheet = workbook.getActiveWorksheet();
  const used = sheet.getUsedRange();
  if (!used) return;

  const rowCount = used.getRowCount();
  if (rowCount < 2) return;

  const range = sheet.getRangeByIndexes(1, 0, rowCount - 1, 7);
  const values = range.getValues();

  // Group pending rows by target role so we batch up to 25 companies per API call
  const byRole: Record<string, Array<{ idx: number; company: string }>> = {};
  for (let i = 0; i < values.length; i++) {
    const company = String(values[i][0] ?? "").trim();
    const role = String(values[i][1] ?? "").trim();
    const existingEmail = String(values[i][4] ?? "").trim();
    if (!company || !role || existingEmail) continue;
    if (!byRole[role]) byRole[role] = [];
    byRole[role].push({ idx: i, company });
  }

  for (const role of Object.keys(byRole)) {
    const items = byRole[role];
    for (let start = 0; start < items.length; start += 25) {
      const chunk = items.slice(start, start + 25);
      const res = await fetch("https://peoplesearch.im/api/v1/companies/people", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          companies: chunk.map((c) => c.company),
          who: role,
          perCompany: 1,
          withEmail: true,
        }),
      });

      const data = (await res.json()) as CompaniesPeopleResponse;
      if (!res.ok) {
        const buy = data.topUp?.buyUrl ? ` Top up: ${data.topUp.buyUrl}` : " Top up: https://peoplesearch.im/pricing";
        throw new Error(`PeopleSearch.im HTTP ${res.status}: ${data.message || data.error || "Request failed"}${res.status === 402 ? buy : ""}`);
      }

      const companies = Array.isArray(data.companies) ? data.companies : [];
      for (let c = 0; c < chunk.length; c++) {
        const rowIdx = chunk[c].idx;
        const person = companies[c]?.people?.[0];
        if (person) {
          values[rowIdx][2] = person.name || person.fullName || "";
          values[rowIdx][3] = person.title || person.headline || "";
          values[rowIdx][4] = person.email || person.workEmail || "";
          values[rowIdx][5] = person.linkedinUrl || person.linkedin_url || "";
          values[rowIdx][6] = values[rowIdx][4] ? "Verified" : "Profile only (0 email credits)";
        } else {
          values[rowIdx][6] = "No match (0 credits charged)";
        }
      }
    }
  }

  range.setValues(values);
}
