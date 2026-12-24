import assert from "node:assert/strict";
import test from "node:test";
import { findWorkEmail, RAYCAST_USER_AGENT, revealPerson, searchPeople, verifyEmail } from "../src/api.ts";

test("Raycast API client: search, reveal, findWorkEmail, verifyEmail, 401/402", async () => {
  const seenHeaders: Array<Record<string, string>> = [];

  const mockFetch = (async (url: string | URL | Request, init?: RequestInit) => {
    seenHeaders.push((init?.headers || {}) as Record<string, string>);
    const u = String(url);
    if (u.endsWith("/api/v1/search")) {
      return new Response(
        JSON.stringify({ total: 12, results: [{ key: "k1", token: "t1", maskedName: "J. Lee", title: "CTO", location: "NYC" }] }),
        { status: 200 },
      );
    }
    if (u.endsWith("/api/v1/reveal")) {
      return new Response(
        JSON.stringify({ id: "p1", balance: 8, profile: { name: "Jordan Lee", email: "jordan@acme.com", linkedinUrl: "https://linkedin.com/in/jlee" } }),
        { status: 200 },
      );
    }
    const body = JSON.parse(String(init?.body || "{}"));
    if (body.tool === "work-email-finder") {
      return new Response(
        JSON.stringify({ balance: 6, result: { found: true, profile: { email: "jordan@acme.com", emailCertainty: "ultra_sure" } } }),
        { status: 200 },
      );
    }
    return new Response(JSON.stringify({ error: "insufficient", topUpUrl: "https://peoplesearch.im/buy/rc1" }), { status: 402 });
  }) as typeof fetch;

  const s = await searchPeople("sk_sift_test", "CTO in NYC", 10, mockFetch);
  assert.equal(s.ok, true);
  if (s.ok) assert.equal(s.data.total, 12);
  assert.equal(seenHeaders[0]["User-Agent"], RAYCAST_USER_AGENT);

  const r = await revealPerson("sk_sift_test", "t1", true, mockFetch);
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.data.email, "jordan@acme.com");

  const f = await findWorkEmail("sk_sift_test", { firstname: "Jordan", lastname: "Lee", domainOrCompany: "acme.com" }, mockFetch);
  assert.equal(f.ok, true);
  if (f.ok) assert.equal(f.data.email, "jordan@acme.com");

  const v = await verifyEmail("sk_sift_test", "jordan@acme.com", mockFetch);
  assert.equal(v.ok, false);
  if (!v.ok) {
    assert.equal(v.code, "out_of_credits");
    assert.equal(v.refillUrl, "https://peoplesearch.im/buy/rc1");
  }

  const unauth = await searchPeople("", "CTO", 5, mockFetch);
  assert.equal(unauth.ok, false);
  if (!unauth.ok) assert.equal(unauth.code, "unauthorized");
});
