# PeopleSearch.im for Mastra AI Agents

Connect Mastra (`mastra.ai`) agents to PeopleSearch.im for plain-English B2B people search, live-verified work emails, email verification, and company decision-maker discovery.

Full cookbook: https://peoplesearch.im/developers/cookbooks/mastra

## Option 1: Hosted MCP via `@mastra/mcp`

```ts
import { MCPClient } from "@mastra/mcp";
import { peopleSearchMastraMcpConfig } from "./index.mjs";

const mcp = new MCPClient(peopleSearchMastraMcpConfig());
const tools = await mcp.getTools();
```

## Option 2: Zero-dependency native Mastra tools

```ts
import { createPeopleSearchMastraTools } from "./index.mjs";

const tools = createPeopleSearchMastraTools({ apiKey: process.env.PEOPLESEARCH_API_KEY });
```

Includes `searchPeople` (free preview), `findWorkEmail` (2 credits, refunded on miss), `verifyEmail` (1 credit), and `findCompanyDecisionMakers` (`newOnly: true`).

## Tests

```bash
npm test
```

## License

MIT
