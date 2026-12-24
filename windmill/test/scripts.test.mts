import assert from "node:assert/strict";
import test from "node:test";
import { main as findWorkEmail } from "../scripts/find_work_email.ts";
import { main as verifyEmail } from "../scripts/verify_email.ts";
import { main as findDecisionMakers } from "../scripts/find_company_decision_makers.ts";

test("find_work_email: success, 402 refill, missing inputs, User-Agent", async () => {
  const origFetch = globalThis.fetch;
  const calls: Array<{ url: string; headers: Record<string, string> }> = [];
  try {
    const empty = await findWorkEmail({ api_key: "sk_sift_test" }, "Ada", "", "stripe.com");
    assert.equal(empty.found, false);
    assert.equal(empty.miss, "missing_inputs");

    globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(url), headers: (init?.headers || {}) as Record<string, string> });
      return new Response(
        JSON.stringify({
          ok: true,
          balance: 50,
          result: { found: true, profile: { email: "ada@stripe.com", emailCertainty: "ultra_sure", linkedinUrl: "https://linkedin.com/in/ada" } },
        }),
        { status: 200 },
      );
    }) as typeof fetch;

    const ok = await findWorkEmail({ api_key: "sk_sift_test" }, "Ada", "Lovelace", "stripe.com");
    assert.equal(ok.found, true);
    assert.equal(ok.email, "ada@stripe.com");
    assert.equal(ok.credits_remaining, 50);
    assert.equal(calls[0].headers["User-Agent"], "peoplesearch-windmill");

    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ error: "insufficient", topUpUrl: "https://peoplesearch.im/buy/wm" }), { status: 402 })) as typeof fetch;
    const ooc = await findWorkEmail({ api_key: "sk_sift_test" }, "Ada", "Lovelace", "stripe.com");
    assert.equal(ooc.miss, "out_of_credits");
    assert.equal(ooc.refill_url, "https://peoplesearch.im/buy/wm");
  } finally {
    globalThis.fetch = origFetch;
  }
});

test("verify_email: deliverable check", async () => {
  const origFetch = globalThis.fetch;
  try {
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ ok: true, balance: 29, result: { found: true, status: "deliverable" } }), { status: 200 })) as typeof fetch;
    const res = await verifyEmail({ api_key: "sk_sift_test" }, "ada@stripe.com");
    assert.equal(res.deliverable, true);
    assert.equal(res.status, "deliverable");
    assert.equal(res.credits_remaining, 29);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test("find_company_decision_makers: loops domains with newOnly and stops cleanly on 402", async () => {
  const origFetch = globalThis.fetch;
  const bodies: Array<Record<string, unknown>> = [];
  let n = 0;
  try {
    globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
      bodies.push(JSON.parse(String(init?.body || "{}")));
      n++;
      if (n === 1) {
        return new Response(
          JSON.stringify({
            ok: true,
            balance: 14,
            profiles: [{ id: "1", profile: { name: "Sam Lee", title: "VP Sales", company: "Stripe", email: "sam@stripe.com", emailStatus: "found" } }],
          }),
          { status: 200 },
        );
      }
      return new Response(JSON.stringify({ error: "insufficient", topUpUrl: "https://peoplesearch.im/buy/wm2" }), { status: 402 });
    }) as typeof fetch;

    const res = await findDecisionMakers({ api_key: "sk_sift_test" }, ["https://stripe.com/", "linear.app"], "VP Sales", 2);
    assert.equal(res.count, 1);
    assert.equal(res.refill_url, "https://peoplesearch.im/buy/wm2");
    assert.equal(bodies[0].newOnly, true);
    assert.deepEqual((bodies[0].filters as Record<string, unknown>).company_domains, ["stripe.com"]);
  } finally {
    globalThis.fetch = origFetch;
  }
});
