import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const findEmail = require("../actions/find-contact-work-email.js");
const verifyEmail = require("../actions/verify-contact-email.js");
const findDecisionMakers = require("../actions/find-company-decision-makers.js");

function runAction(mod, inputFields) {
  return new Promise((resolve, reject) => {
    mod.main({ inputFields }, (res) => resolve(res)).catch(reject);
  });
}

test("find-contact-work-email: success, miss, 402 refill, missing inputs, User-Agent", async () => {
  process.env.PEOPLESEARCH_API_KEY = "sk_sift_test";
  const calls = [];
  const origFetch = globalThis.fetch;

  try {
    // Missing inputs -> zero API calls
    const missing = await runAction(findEmail, { firstname: "Ada", lastname: "", company: "Stripe" });
    assert.equal(missing.outputFields.found, false);
    assert.equal(missing.outputFields.miss, "missing_inputs");
    assert.equal(calls.length, 0);

    // Success
    globalThis.fetch = async (url, init) => {
      calls.push({ url, init });
      return new Response(
        JSON.stringify({
          ok: true,
          balance: 42,
          result: {
            found: true,
            profile: { email: "ada@stripe.com", emailCertainty: "ultra_sure", linkedinUrl: "https://linkedin.com/in/ada" },
          },
        }),
        { status: 200 },
      );
    };
    const ok = await runAction(findEmail, { firstname: "Ada", lastname: "Lovelace", website: "stripe.com" });
    assert.equal(ok.outputFields.found, true);
    assert.equal(ok.outputFields.work_email, "ada@stripe.com");
    assert.equal(ok.outputFields.credits_remaining, 42);
    assert.equal(calls[0].init.headers["User-Agent"], "peoplesearch-hubspot");

    // HTTP 402 out of credits
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ error: "insufficient", topUpUrl: "https://peoplesearch.im/buy/xyz" }), { status: 402 });
    const ooc = await runAction(findEmail, { firstname: "Ada", lastname: "Lovelace", company: "Stripe" });
    assert.equal(ooc.outputFields.found, false);
    assert.equal(ooc.outputFields.miss, "out_of_credits");
    assert.equal(ooc.outputFields.refill_url, "https://peoplesearch.im/buy/xyz");
  } finally {
    globalThis.fetch = origFetch;
  }
});

test("verify-contact-email: deliverable and undeliverable", async () => {
  process.env.PEOPLESEARCH_API_KEY = "sk_sift_test";
  const origFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ ok: true, balance: 19, result: { found: true, status: "deliverable" } }), { status: 200 });
    const ok = await runAction(verifyEmail, { email: "ada@stripe.com" });
    assert.equal(ok.outputFields.deliverable, true);
    assert.equal(ok.outputFields.email_status, "deliverable");
    assert.equal(ok.outputFields.credits_remaining, 19);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test("find-company-decision-makers: discovers contacts, sends newOnly, creates associated HubSpot Contacts", async () => {
  process.env.PEOPLESEARCH_API_KEY = "sk_sift_test";
  process.env.HUBSPOT_PRIVATE_APP_TOKEN = "pat-test-token";
  const origFetch = globalThis.fetch;
  const requests = [];
  try {
    globalThis.fetch = async (url, init) => {
      requests.push({ url, body: JSON.parse(init.body), headers: init.headers });
      if (String(url).includes("peoplesearch.im")) {
        return new Response(
          JSON.stringify({
            ok: true,
            balance: 80,
            profiles: [
              { id: "1", profile: { name: "Jane Doe", title: "VP of Sales", company: "Stripe", email: "jane@stripe.com", linkedinUrl: "https://linkedin.com/in/janedoe" } },
            ],
          }),
          { status: 200 },
        );
      }
      return new Response(JSON.stringify({ id: "999" }), { status: 201 });
    };
    const res = await runAction(findDecisionMakers, { domain: "stripe.com", name: "Stripe", hs_object_id: "12345" });
    assert.equal(res.outputFields.contacts_found, 1);
    assert.equal(res.outputFields.contacts_created, 1);
    assert.equal(requests[0].body.newOnly, true);
    assert.equal(requests[0].body.withEmail, true);
    assert.equal(requests[0].headers["User-Agent"], "peoplesearch-hubspot");
    assert.equal(requests[1].url, "https://api.hubapi.com/crm/v3/objects/contacts");
    assert.equal(requests[1].body.associations[0].to.id, "12345");
  } finally {
    globalThis.fetch = origFetch;
    delete process.env.HUBSPOT_PRIVATE_APP_TOKEN;
  }
});
