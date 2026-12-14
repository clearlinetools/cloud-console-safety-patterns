import { readFileSync } from "node:fs";
import { isDestructiveButtonLabel, matchesProductionPattern } from "../src/index.mjs";

// Run on synthetic text only. No cloud SDK, network request or click is involved.
const file = new URL("./first-click.json", import.meta.url);
const { accounts, buttons } = JSON.parse(readFileSync(file, "utf8"));
console.log("Rule | sample text | match");
for (const { pattern, subject } of accounts) {
  console.log(JSON.stringify(pattern), "|", subject, "|", matchesProductionPattern(pattern, subject));
}
console.log("\nFirst click on a matching page with confirmation enabled");
for (const { label } of buttons) {
  console.log(isDestructiveButtonLabel(label) ? "   PROMPT" : "NO PROMPT", JSON.stringify(label));
}
console.log("\nA missing prompt says nothing about the effect of a click.");
