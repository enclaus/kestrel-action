#!/usr/bin/env node
// Scan the Solidity files changed in a pull request with Kestrel and print a Markdown summary for the
// GitHub check page. Runs on the developer's own CI runner; their code never leaves it. No model calls.
// Needs forge and anvil on PATH (the action installs Foundry).
//
//   node scan-pr.mjs <file.sol> [more.sol ...] [--show-exploit] [--fail-on-find]
//   node scan-pr.mjs --files-from changed-sol.txt [--show-exploit] [--fail-on-find]
import { appendFileSync, readFileSync } from "node:fs";
import { renderCiSummary, scanCiSource, solFilesToScan } from "@enclaus/scan";

const args = process.argv.slice(2);
const showExploit = args.includes("--show-exploit");
const failOnFind = args.includes("--fail-on-find");
const i = args.indexOf("--files-from");
const paths =
  i !== -1
    ? readFileSync(args[i + 1], "utf8").split("\n").map((s) => s.trim()).filter(Boolean)
    : args.filter((a) => !a.startsWith("--"));

const files = solFilesToScan(paths);
const results = [];
for (const file of files) {
  let source;
  try {
    source = readFileSync(file, "utf8");
  } catch {
    continue; // deleted in the PR, or unreadable
  }
  console.error(`kestrel: scanning ${file} ...`); // progress to stderr; never the exploit
  results.push(await scanCiSource(file, source));
}

const summary = renderCiSummary(results, { showExploit });
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + "\n");

const found = results.filter((r) => r.verdict === "exploit-found").length;
process.exit(failOnFind && found > 0 ? 1 : 0);
