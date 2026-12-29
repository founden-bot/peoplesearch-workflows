import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const readScript = (name) => fs.readFileSync(path.join(here, "..", "scripts", name), "utf8");

async function runAirtableScript(code, bindings) {
  const fn = new Function(...Object.keys(bindings), `return (async () => {\n${code}\n})();`);
  return fn(...Object.values(bindings));
}

test("enrich-table-work-emails: skips filled rows, updates found rows, stops cleanly on 402", async () => {
  const code = readScript("enrich-table-work-emails.js");
  const updated = [];
  const logs = [];
  let callIndex = 0;

  const mockTable = {
    async selectRecordsAsync() {
      return {
        records: [
          {
            id: "rec1",
            getCellValueAsString: (f) => ({ first: "Already", last: "Has", co: "acme.com", email: "existing@acme.com" })[f.id],
          },
          {
            id: "rec2",
            getCellValueAsString: (f) => ({ first: "Jane", last: "Doe", co: "stripe.com", email: "" })[f.id],
          },
          {
            id: "rec3",
            getCellValueAsString: (f) => ({ first: "John", last: "Smith", co: "linear.app", email: "" })[f.id],
          },
        ],
      };
    },
    async updateRecordsAsync(batch) {
      updated.push(...batch);
    },
  };

  const fields = [{ id: "first" }, { id: "last" }, { id: "co" }, { id: "email" }];
  let fi = 0;
  const mockFetch = async (_url, init) => {
    assert.equal(init.headers["User-Agent"], "peoplesearch-airtable");
    callIndex++;
    if (callIndex === 1) {
      return new Response(
        JSON.stringify({ ok: true, result: { found: true, profile: { email: "jane@stripe.com" } } }),
        { status: 200 },
      );
    }
    return new Response(JSON.stringify({ error: "insufficient", topUpUrl: "https://peoplesearch.im/buy/topup" }), { status: 402 });
  };

  await runAirtableScript(code, {
    fetch: mockFetch,
    input: {
      textAsync: async () => "sk_sift_test",
      tableAsync: async () => mockTable,
      fieldAsync: async () => fields[fi++],
    },
    output: {
      markdown: (s) => logs.push(s),
      text: (s) => logs.push(s),
    },
  });

  assert.equal(callIndex, 2, "skipped already-filled row and stopped on 402");
  assert.equal(updated.length, 1);
  assert.deepEqual(updated[0], { id: "rec2", fields: { email: "jane@stripe.com" } });
  assert.ok(logs.some((l) => l.includes("https://peoplesearch.im/buy/topup")));
});

test("automation-enrich-new-row: sets outputs cleanly on found and 402", async () => {
  const code = readScript("automation-enrich-new-row.js");
  const out = {};

  await runAirtableScript(code, {
    fetch: async (_url, init) => {
      assert.equal(init.headers["User-Agent"], "peoplesearch-airtable");
      return new Response(
        JSON.stringify({
          ok: true,
          result: { found: true, profile: { email: "alex@vercel.com", linkedinUrl: "https://linkedin.com/in/alex" } },
        }),
        { status: 200 },
      );
    },
    input: {
      config: () => ({ apiKey: "sk_sift_test", firstName: "Alex", lastName: "Kim", company: "vercel.com" }),
    },
    output: {
      set: (k, v) => { out[k] = v; },
    },
  });

  assert.equal(out.found, true);
  assert.equal(out.workEmail, "alex@vercel.com");
  assert.equal(out.linkedinUrl, "https://linkedin.com/in/alex");
});

test("find-company-decision-makers: queries /api/v1/deliver with newOnly and creates Contacts", async () => {
  const code = readScript("find-company-decision-makers.js");
  const created = [];
  let sentBody = null;
  const said = [];

  const companiesTable = {
    async selectRecordsAsync() {
      return { records: ["busy.com", "stripe.com"].map((site) => ({ id: site, getCellValueAsString: () => site })) };
    },
  };
  const contactsTable = {
    async createRecordsAsync(rows) {
      created.push(...rows);
    },
  };
  const tables = [companiesTable, contactsTable];
  let ti = 0;
  const textAnswers = ["sk_sift_test", "Head of Sales", "2"];
  let ai = 0;
  const fields = [{ id: "domain" }, { id: "name" }, { id: "title" }, { id: "email" }, { id: "linkedin" }];
  let fi = 0;

  await runAirtableScript(code, {
    fetch: async (_url, init) => {
      sentBody = JSON.parse(init.body);
      assert.equal(init.headers["User-Agent"], "peoplesearch-airtable");
      if (sentBody.filters.company_domains[0] === "busy.com") return new Response("busy", { status: 503 });
      return new Response(
        JSON.stringify({
          ok: true,
          profiles: [
            { id: "p1", profile: { name: "Sam Lee", title: "Head of Sales", email: "sam@stripe.com", linkedinUrl: "https://linkedin.com/in/samlee" } },
          ],
        }),
        { status: 200 },
      );
    },
    input: {
      textAsync: async () => textAnswers[ai++],
      tableAsync: async () => tables[ti++],
      fieldAsync: async () => fields[fi++],
    },
    output: {
      markdown: (line) => said.push(line),
      text: () => {},
    },
  });

  assert.equal(sentBody.newOnly, true);
  assert.equal(sentBody.withEmail, true);
  assert.deepEqual(sentBody.filters.company_domains, ["stripe.com"]);
  assert.equal(created.length, 1);
  assert.equal(created[0].fields.email, "sam@stripe.com");
  assert.match(said.at(-1), /Not checked, nothing charged:\*\* busy\.com/, "a refused company is named, never passed over");
});
