# mastra-peoplesearch

Zero-dependency [PeopleSearch.im](https://peoplesearch.im) tools and `@mastra/mcp` `MCPClient` configuration for **Mastra AI agents** running on **Claude, Gemini, Perplexity, or OpenAI**.

Search B2B professionals in plain English, batch up to **25 company domains** in a single call (`POST /api/v1/companies/people`), identify hiring managers from job URLs, and pull live-verified work emails with **100% automatic 1-credit refunds on email misses**.

## Install

```bash
npm install mastra-peoplesearch
```

Get a free API key (10 starter credits, no card required): https://peoplesearch.im/developers#api-keys

## Quickstart with Claude or Gemini in Mastra

```ts
import { Agent } from "@mastra/core/agent";
import { MCPClient } from "@mastra/mcp";
import { peopleSearchMastraMcpConfig } from "mastra-peoplesearch";

const mcp = new MCPClient(peopleSearchMastraMcpConfig({
  apiKey: process.env.PEOPLESEARCH_API_KEY,
}));

export const sourcingAgent = new Agent({
  name: "Q1 Recruiting & Outbound Agent",
  model: "anthropic/claude-sonnet-4-5", // or "google/gemini-2.5-pro"
  instructions: "Find hiring managers and verified work emails using PeopleSearch.im.",
  tools: await mcp.getTools(),
});
```

Or use the six zero-dependency native tools directly:

```ts
import { createPeopleSearchMastraTools } from "mastra-peoplesearch";

const tools = createPeopleSearchMastraTools({ apiKey: process.env.PEOPLESEARCH_API_KEY });

// Batch up to 25 target company domains in one call:
const batch = await tools.findPeopleAtCompanies.execute({
  context: {
    companies: ["stripe.com", "linear.app", "vercel.com"],
    who: "Head of Engineering or VP Recruiting",
    perCompany: 2,
    withEmail: true,
  },
});
```

## Tools Included

| Tool | Endpoint | Cost |
| --- | --- | --- |
| `searchPeople` | `POST /api/v1/search` | Free preview |
| `findPeopleAtCompanies` | `POST /api/v1/companies/people` | 1 cr/profile + 1 cr/verified email (0 cr on empty domains) |
| `findHiringManager` | `POST /api/v1/hiring-manager` | Free preview |
| `findCompanyDecisionMakers` | `POST /api/v1/deliver` (`newOnly: true`) | 1 cr/profile + 1 cr/verified email |
| `findWorkEmail` | `POST /api/v1/tools` (`work-email-finder`) | 2 cr (refunded on miss) |
| `verifyEmail` | `POST /api/v1/tools` (`email-verifier`) | 1 cr |

## Q1 2027 Live Production Accuracy

Published open benchmark dataset: [doi.org/10.5281/zenodo.25889070](https://doi.org/10.5281/zenodo.25889070)

- **85.7%** plain-English search match rate (`89.0%` industry+geo+role, `88.0%` company+role)
- **61.1%** live verified work-email hit rate for Recruiting/HR roles, **60.0%** for C-Suite/Founders, **55.0%** for Finance/Ops/Legal (`53.4%` overall)
- **100% automatic 1-credit refund** whenever no verified email is found

## Pricing (No Seat Contracts)

- **One-time packs** (valid 12 months): **$5 Trial** (100 cr; 150 cr with +50% new-account bonus in first 7 days), **$19 Starter** (500 cr), **$50 Scale** (1,800 cr)
- **Monthly Rollover** (20% off Month 1, unused credits roll over 12 months): **$19/mo Starter** ($15.20 mo 1, 600 cr/mo), **$49/mo Growth** ($39.20 mo 1, 1,800 cr/mo)
- **AWS Marketplace** (pay-as-you-go on AWS bill, $0.04/cr): https://peoplesearch.im/developers/aws-marketplace

## Links

- Remote MCP endpoint: `https://peoplesearch.im/api/mcp`
- Mastra guide: https://peoplesearch.im/developers/cookbooks/mastra
- Claude, Perplexity & Gemini Starter Kit: https://github.com/founden-bot/peoplesearch-claude-gemini-perplexity-kit
- Pricing: https://peoplesearch.im/pricing

## License

MIT
