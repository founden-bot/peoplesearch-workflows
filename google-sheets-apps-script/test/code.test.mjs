import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

function loadAppsScript({ fetchImpl, initialRows = [] } = {}) {
  const props = new Map([["PEOPLESEARCH_API_KEY", "ps_test_key"]]);
  const cache = new Map();
  const alerts = [];
  let writtenRows = initialRows.map((r) => [...r]);

  const sandbox = {
    PropertiesService: {
      getUserProperties: () => ({
        getProperty: (k) => props.get(k) ?? null,
        setProperty: (k, v) => props.set(k, v),
      }),
    },
    CacheService: {
      getUserCache: () => ({
        get: (k) => cache.get(k) ?? null,
        put: (k, v) => cache.set(k, v),
      }),
    },
    Utilities: {
      DigestAlgorithm: { SHA_256: "sha256" },
      computeDigest: (_alg, str) => Array.from(crypto.createHash("sha256").update(str).digest()),
    },
    UrlFetchApp: {
      fetch: fetchImpl,
    },
    SpreadsheetApp: {
      getUi: () => ({
        ButtonSet: { OK: "OK", OK_CANCEL: "OK_CANCEL" },
        Button: { OK: "OK" },
        alert: (...args) => alerts.push(args),
      }),
      getActiveSheet: () => ({
        getActiveRange: () => ({
          getRow: () => 2,
          getColumn: () => 1,
          getNumRows: () => writtenRows.length,
        }),
        getRange: () => ({
          getValues: () => writtenRows.map((r) => [...r]),
          setValues: (v) => {
            writtenRows = v;
          },
        }),
      }),
    },
  };

  const code = fs.readFileSync(path.resolve(import.meta.dirname, "../Code.gs"), "utf8");
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  return { sandbox, alerts, getWrittenRows: () => writtenRows };
}

test("PEOPLESEARCH_EMAIL caches positive response to prevent Sheets recalc double-charge", () => {
  let calls = 0;
  const { sandbox } = loadAppsScript({
    fetchImpl: (url, opts) => {
      calls++;
      assert.equal(url, "https://peoplesearch.im/api/v1/tools");
      assert.equal(opts.headers.Authorization, "Bearer ps_test_key");
      const body = JSON.parse(opts.payload);
      assert.equal(body.tool, "work-email-finder");
      assert.equal(body.input.domainOrCompany, "stripe.com");
      return {
        getResponseCode: () => 200,
        getContentText: () => JSON.stringify({ ok: true, email: "jane@stripe.com" }),
      };
    },
  });

  assert.equal(sandbox.PEOPLESEARCH_EMAIL("Jane", "Doe", "stripe.com"), "jane@stripe.com");
  assert.equal(sandbox.PEOPLESEARCH_EMAIL("Jane", "Doe", "stripe.com"), "jane@stripe.com");
  assert.equal(calls, 1, "second Sheets recalculation must hit UserCache");
});

test("PEOPLESEARCH_DECISION_MAKERS returns 2D spill rows and handles HTTP 402 buyUrl", () => {
  const { sandbox } = loadAppsScript({
    fetchImpl: (url) => {
      assert.equal(url, "https://peoplesearch.im/api/v1/companies/people");
      return {
        getResponseCode: () => 200,
        getContentText: () =>
          JSON.stringify({
            ok: true,
            companies: [
              {
                people: [
                  {
                    name: "Alex Rivera",
                    title: "VP Sales",
                    email: "alex@linear.app",
                    linkedinUrl: "https://linkedin.com/in/alexrivera",
                  },
                ],
              },
            ],
          }),
      };
    },
  });

  const rows = sandbox.PEOPLESEARCH_DECISION_MAKERS("linear.app", "VP Sales", 2);
  assert.deepEqual(JSON.parse(JSON.stringify(rows)), [["Alex Rivera", "VP Sales", "alex@linear.app", "https://linkedin.com/in/alexrivera"]]);

  const { sandbox: s402 } = loadAppsScript({
    fetchImpl: () => ({
      getResponseCode: () => 402,
      getContentText: () =>
        JSON.stringify({ error: "Not enough credits", topUp: { buyUrl: "https://peoplesearch.im/buy?pack=starter" } }),
    }),
  });
  assert.throws(
    () => s402.PEOPLESEARCH_CREDITS(),
    /https:\/\/peoplesearch\.im\/buy\?pack=starter/
  );
});

test("psEnrichSelectedRows batches companies by role and skips already-populated email rows", () => {
  const payloads = [];
  const { sandbox, getWrittenRows } = loadAppsScript({
    initialRows: [
      ["stripe.com", "Head of Recruiting", "", "", "", "", ""],
      ["already.com", "Head of Recruiting", "Existing", "VP", "done@already.com", "", "Verified"],
      ["linear.app", "Head of Recruiting", "", "", "", "", ""],
    ],
    fetchImpl: (_url, opts) => {
      const body = JSON.parse(opts.payload);
      payloads.push(body);
      return {
        getResponseCode: () => 200,
        getContentText: () =>
          JSON.stringify({
            ok: true,
            companies: [
              { people: [{ name: "Sam Chen", title: "Head of Recruiting", email: "sam@stripe.com", linkedinUrl: "https://linkedin.com/in/sam" }] },
              { people: [] },
            ],
          }),
      };
    },
  });

  sandbox.psEnrichSelectedRows();
  assert.equal(payloads.length, 1);
  assert.deepEqual(payloads[0].companies, ["stripe.com", "linear.app"]);
  const out = getWrittenRows();
  assert.equal(out[0][4], "sam@stripe.com");
  assert.equal(out[0][6], "Verified");
  assert.equal(out[1][4], "done@already.com");
  assert.equal(out[2][6], "No match (0 credits charged)");
});
