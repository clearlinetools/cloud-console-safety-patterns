import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isDestructiveButtonLabel, matchesProductionPattern } from "../src/index.mjs";

const file = new URL("../examples/first-click.json", import.meta.url);
const { accounts, buttons } = JSON.parse(readFileSync(file, "utf8"));
for (const { pattern, subject, match } of accounts) {
  test(`account ${JSON.stringify(pattern)} on ${subject}`, () => {
    assert.equal(matchesProductionPattern(pattern, subject), match);
  });
}
for (const { label, match } of buttons) {
  test(`button ${JSON.stringify(label)}`, () => {
    assert.equal(isDestructiveButtonLabel(label), match);
  });
}
