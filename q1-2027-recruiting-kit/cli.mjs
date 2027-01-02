#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { RecruitingClient, extractPeople, parseCompanyList, toAtsCsv } from "../index.mjs";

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

const HELP = `peoplesearch-recruiting (PeopleSearch.im Q1 Recruiting & Hiring Manager CLI)

Usage:
  npx peoplesearch-recruiting hiring-manager --company stripe.com --role "Staff ML Engineer" [--reveal]
  npx peoplesearch-recruiting hiring-manager --url "https://boards.greenhouse.io/..." [--reveal]
  npx peoplesearch-recruiting jobs --domain linear.app
  npx peoplesearch-recruiting source --query "Senior Rust Engineers in Berlin" --count 25 [--verified-only] [--out candidates.csv]
  npx peoplesearch-recruiting companies --csv target-companies.csv --role "VP Engineering or Engineering Manager" --per-company 2 [--verified-only] [--out managers.csv]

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

  const client = new RecruitingClient({
    apiKey: args["api-key"] || process.env.PEOPLESEARCH_API_KEY,
    baseUrl: args["base-url"] || process.env.PEOPLESEARCH_BASE_URL || "https://peoplesearch.im",
  });

  if (cmd === "jobs") {
    const res = await client.getCompanyJobs(args.domain);
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (cmd === "hiring-manager") {
    const res = await client.findHiringManager({
      company: args.company,
      role: args.role,
      url: args.url,
      reveal: Boolean(args.reveal),
      withEmail: args["no-email"] ? false : true,
    });
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (cmd === "source") {
    const res = await client.sourceCandidates({
      query: args.query,
      count: Number(args.count || 20),
      withEmail: args["no-email"] ? false : true,
      newOnly: args["include-seen"] ? false : true,
      maxRoleMonths: args["max-role-months"] ? Number(args["max-role-months"]) : undefined,
      roleRecencyMode: args["recency-mode"],
    });
    if (args.out) {
      const csv = toAtsCsv(extractPeople(res), { verifiedOnly: Boolean(args["verified-only"]) });
      writeFileSync(args.out, csv, "utf8");
      console.log(`Wrote ${csv.trim().split("\n").length - 1} contacts to ${args.out}`);
    } else {
      console.log(JSON.stringify(res, null, 2));
    }
    return;
  }

  if (cmd === "companies") {
    const companies = parseCompanyList(readFileSync(args.csv, "utf8"));
    const res = await client.findPeopleAtCompanies({
      companies,
      role: args.role,
      perCompany: Number(args["per-company"] || 2),
      withEmail: args["no-email"] ? false : true,
      newOnly: args["include-seen"] ? false : true,
    });
    if (args.out) {
      const csv = toAtsCsv(extractPeople(res), { verifiedOnly: Boolean(args["verified-only"]) });
      writeFileSync(args.out, csv, "utf8");
      console.log(`Wrote ${csv.trim().split("\n").length - 1} contacts to ${args.out}`);
    } else {
      console.log(JSON.stringify(res, null, 2));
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
