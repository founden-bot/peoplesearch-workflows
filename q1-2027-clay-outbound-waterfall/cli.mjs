#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { ClayWaterfallClient, extractContacts, formatOutboundCsv, loadClayRecipes, parseSimpleCsv } from "../index.mjs";

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const cur = argv[i];
    if (cur.startsWith("--")) {
      const key = cur.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        args[key] = true;
      } else {
        args[key] = next;
        i++;
      }
    } else {
      args._.push(cur);
    }
  }
  return args;
}

const HELP = `clay-peoplesearch (PeopleSearch.im Clay HTTP API & Outbound Waterfall CLI)

Usage:
  npx clay-peoplesearch recipes [--out clay-http-api-recipes.json]
  npx clay-peoplesearch waterfall --csv accounts.csv --role "VP Sales or Head of RevOps" --per-company 2 --format instantly|smartlead|lemlist|clay [--out enriched.csv]
  npx clay-peoplesearch new-buyers --query "VP Marketing at SaaS companies in US" --count 25 --max-role-months 6 --format instantly [--out new-buyers.csv]
  npx clay-peoplesearch enrich-emails --csv names.csv --format instantly|smartlead|lemlist|clay [--out verified.csv]

Environment:
  PEOPLESEARCH_API_KEY   Get a free key (10 free credits, packs from $5, $0 seat fees):
                         https://peoplesearch.im/developers#api-keys
`;

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const cmd = args._[0];
  if (!cmd || args.help || args.h) {
    console.log(HELP);
    process.exit(0);
  }

  if (cmd === "recipes") {
    const recipes = loadClayRecipes();
    const out = JSON.stringify(recipes, null, 2);
    if (args.out) {
      writeFileSync(args.out, `${out}\n`, "utf8");
      console.log(`Wrote ${recipes.recipes.length} Clay HTTP API recipes to ${args.out}`);
    } else {
      console.log(out);
    }
    return;
  }

  const client = new ClayWaterfallClient({
    apiKey: args["api-key"] || process.env.PEOPLESEARCH_API_KEY,
    baseUrl: args["base-url"] || process.env.PEOPLESEARCH_BASE_URL || "https://peoplesearch.im",
  });

  if (cmd === "waterfall") {
    const parsed = parseSimpleCsv(readFileSync(args.csv, "utf8"));
    const companies = parsed.map((r) => r.domain || r.website || r.company).filter(Boolean);
    const res = await client.enrichCompanies({
      companies,
      role: args.role,
      perCompany: Number(args["per-company"] || 2),
      withEmail: true,
      newOnly: args["include-seen"] ? false : true,
    });
    const csv = formatOutboundCsv(extractContacts(res), {
      format: args.format || "clay",
      verifiedOnly: args["include-unverified"] ? false : true,
    });
    if (args.out) {
      writeFileSync(args.out, csv, "utf8");
      console.log(`Wrote ${csv.trim().split("\n").length - 1} verified outbound rows to ${args.out}`);
    } else {
      process.stdout.write(csv);
    }
    return;
  }

  if (cmd === "new-buyers") {
    const res = await client.findNewDecisionMakers({
      query: args.query,
      count: Number(args.count || 25),
      maxRoleMonths: Number(args["max-role-months"] || 6),
      newOnly: args["include-seen"] ? false : true,
    });
    const csv = formatOutboundCsv(extractContacts(res), {
      format: args.format || "clay",
      verifiedOnly: args["include-unverified"] ? false : true,
    });
    if (args.out) {
      writeFileSync(args.out, csv, "utf8");
      console.log(`Wrote ${csv.trim().split("\n").length - 1} new-in-role buyers to ${args.out}`);
    } else {
      process.stdout.write(csv);
    }
    return;
  }

  if (cmd === "enrich-emails") {
    const parsed = parseSimpleCsv(readFileSync(args.csv, "utf8"));
    const rows = parsed
      .map((r) => ({
        name: r.full_name || r.name || [r.first_name, r.last_name].filter(Boolean).join(" ").trim(),
        company: r.domain || r.company_domain || r.website || r.company || "",
      }))
      .filter((r) => r.name && r.company);
    const enriched = await client.enrichWorkEmails(rows);
    const csv = formatOutboundCsv(enriched, {
      format: args.format || "clay",
      verifiedOnly: args["include-unverified"] ? false : true,
    });
    if (args.out) {
      writeFileSync(args.out, csv, "utf8");
      console.log(`Wrote ${csv.trim().split("\n").length - 1} verified contacts to ${args.out}`);
    } else {
      process.stdout.write(csv);
    }
    return;
  }

  console.error(`Unknown command: ${cmd}\n`);
  console.error(HELP);
  process.exit(1);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
