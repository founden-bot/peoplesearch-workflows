import assert from "node:assert/strict";
import test from "node:test";
import { createPeopleSearchMastraTools, peopleSearchMastraMcpConfig, MASTRA_USER_AGENT } from "../index.mjs";

test("peopleSearchMastraMcpConfig builds Streamable HTTP MCPClient config with auth header", () => {
  const cfg = peopleSearchMastraMcpConfig({ apiKey: "sk_sift_test" });
  assert.equal(cfg.servers.peoplesearch.url.href, "https://peoplesearch.im/api/mcp");
  assert.equal(cfg.servers.peoplesearch.requestInit.headers.Authorization, "Bearer sk_sift_test");
  assert.equal(cfg.servers.peoplesearch.requestInit.headers["User-Agent"], MASTRA_USER_AGENT);
});

test("createPeopleSearchMastraTools handles all 6 tools and 402 refill", async () => {
  const seen = [];
  const mockFetch = async (url, init) => {
    seen.push({ url, body: JSON.parse(init.body), headers: init.headers });
    if (url.endsWith("/api/v1/search")) {
      return new Response(
        JSON.stringify({ total: 42, results: [{ key: "k1", maskedName: "A. Smith", title: "CTO", location: "London" }] }),
        { status: 200 },
      );
    }
    if (url.endsWith("/api/v1/companies/people")) {
      return new Response(
        JSON.stringify({ results: [{ company: "stripe.com", state: "found", people: [{ id: "p1" }] }], left: [] }),
        { status: 200 },
      );
    }
    if (url.endsWith("/api/v1/hiring-manager")) {
      return new Response(
        JSON.stringify({ company: "Linear", candidates: [{ key: "hm1", title: "VP Engineering" }] }),
        { status: 200 },
      );
    }
    if (url.endsWith("/api/v1/deliver")) {
      return new Response(
        JSON.stringify({ balance: 18, profiles: [{ id: "p1", profile: { name: "Alex Smith", title: "VP Sales", email: "alex@stripe.com", emailStatus: "found" } }] }),
        { status: 200 },
      );
    }
    const payload = JSON.parse(init.body);
    if (payload.tool === "work-email-finder") {
      return new Response(
        JSON.stringify({ balance: 16, result: { found: true, profile: { email: "alex@stripe.com", emailCertainty: "ultra_sure" } } }),
        { status: 200 },
      );
    }
    return new Response(JSON.stringify({ error: "insufficient", topUpUrl: "https://peoplesearch.im/buy/m1" }), { status: 402 });
  };

  const tools = createPeopleSearchMastraTools({ apiKey: "sk_sift_test", fetchImpl: mockFetch });

  const s = await tools.searchPeople.execute({ context: { query: "CTOs in London", limit: 5 } });
  assert.equal(s.ok, true);
  assert.equal(s.total, 42);
  assert.equal(seen[0].headers["User-Agent"], MASTRA_USER_AGENT);

  const batch = await tools.findPeopleAtCompanies.execute({ context: { companies: ["stripe.com"], who: "VP Sales" } });
  assert.equal(batch.ok, true);
  assert.equal(batch.results[0].company, "stripe.com");

  const hm = await tools.findHiringManager.execute({ context: { role: "Staff Engineer", company: "Linear" } });
  assert.equal(hm.ok, true);
  assert.equal(hm.candidates[0].title, "VP Engineering");

  const e = await tools.findWorkEmail.execute({ context: { firstname: "Alex", lastname: "Smith", domainOrCompany: "stripe.com" } });
  assert.equal(e.ok, true);
  assert.equal(e.email, "alex@stripe.com");

  const dm = await tools.findCompanyDecisionMakers.execute({ context: { domain: "stripe.com", roles: "VP Sales", count: 2 } });
  assert.equal(dm.ok, true);
  assert.equal(dm.profiles[0].email, "alex@stripe.com");

  const v = await tools.verifyEmail.execute({ context: { email: "alex@stripe.com" } });
  assert.equal(v.ok, false);
  assert.equal(v.error, "out_of_credits");
  assert.equal(v.refillUrl, "https://peoplesearch.im/buy/m1");
});
