import test from "node:test";
import assert from "node:assert/strict";
import {
  CLOUD_CONSOLE_ORIGINS,
  extractAwsAccountIds,
  isDestructiveButtonLabel,
  makePageSubject,
  matchesProductionPattern,
  normalizeAccountDigits
} from "../src/index.mjs";

test("extractAwsAccountIds handles contiguous, hyphenated, and spaced 12-digit IDs", () => {
  const sample = "Account 1234-5678-9012 / backup 2345 6789 0123 / raw 345678901234 / ts 1733690000123";
  assert.deepEqual(extractAwsAccountIds(sample), [
    "123456789012",
    "234567890123",
    "345678901234"
  ]);
});

test("normalizeAccountDigits ignores 13-digit numbers", () => {
  assert.equal(normalizeAccountDigits("order 1234567890123"), "order 1234567890123");
});

test("matchesProductionPattern avoids false positives on timestamps", () => {
  const subject = makePageSubject(
    "https://console.aws.amazon.com/s3/home",
    "S3 Console",
    "Timestamp 1234567890123 Account 9999-8888-7777"
  );
  assert.equal(matchesProductionPattern("1234-5678-9012", subject), false);
  assert.equal(matchesProductionPattern("999988887777", subject), true);
  assert.equal(matchesProductionPattern("s3 console", subject), true);
});

test("isDestructiveButtonLabel handles trailing counts and rejects long prose", () => {
  assert.equal(isDestructiveButtonLabel("Delete (3)"), true);
  assert.equal(isDestructiveButtonLabel("Terminate instance"), true);
  assert.equal(isDestructiveButtonLabel("Empty bucket"), true);
  assert.equal(isDestructiveButtonLabel("Delete this item only after reviewing the full migration guide"), false);
  assert.equal(isDestructiveButtonLabel("Create bucket"), false);
});

test("CLOUD_CONSOLE_ORIGINS covers AWS, GCP, Azure, and Cloudflare", () => {
  assert.deepEqual(Object.keys(CLOUD_CONSOLE_ORIGINS), ["aws", "gcp", "azure", "cloudflare"]);
});
