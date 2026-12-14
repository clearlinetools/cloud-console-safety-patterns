/**
 * Minimal, zero-dependency browser matching primitives for cloud console guards.
 * Pure functions designed to run locally inside Manifest V3 content scripts
 * with zero network access.
 */

export const CLOUD_CONSOLE_ORIGINS = Object.freeze({
  aws: [
    "https://console.aws.amazon.com/*",
    "https://*.console.aws.amazon.com/*"
  ],
  gcp: ["https://console.cloud.google.com/*"],
  azure: ["https://portal.azure.com/*"],
  cloudflare: ["https://dash.cloudflare.com/*"]
});

const FIXED_DESTRUCTIVE_PHRASES = new Set([
  "delete bucket",
  "empty bucket",
  "terminate instance",
  "terminate instances",
  "delete stack",
  "delete cluster",
  "delete database",
  "delete table",
  "delete function",
  "delete distribution",
  "delete zone",
  "delete project",
  "delete resource group",
  "remove",
  "destroy",
  "purge everything",
  "purge cache"
]);

const DESTRUCTIVE_START_VERBS = new Set([
  "delete",
  "terminate",
  "destroy",
  "drop",
  "empty",
  "purge"
]);

/**
 * Normalize 12-digit AWS account IDs written as 1234-5678-9012 or 1234 5678 9012
 * without corrupting longer numbers such as 13-digit timestamps.
 */
export function normalizeAccountDigits(text) {
  return String(text ?? "").replace(
    /(?<!\d)(\d{4})[-\s]?(\d{4})[-\s]?(\d{4})(?!\d)/g,
    "$1$2$3"
  );
}

/**
 * Extract unique standalone 12-digit account IDs from text in appearance order.
 */
export function extractAwsAccountIds(text) {
  const ids = new Set();
  for (const match of normalizeAccountDigits(text).matchAll(/(?<!\d)\d{12}(?!\d)/g)) {
    ids.add(match[0]);
  }
  return [...ids];
}

/**
 * Build a bounded match subject string from URL, document title, and visible body text.
 */
export function makePageSubject(href, title, bodyText, maxBodyChars = 5000) {
  return `${href ?? ""}\n${title ?? ""}\n${String(bodyText ?? "").slice(0, maxBodyChars)}`;
}

/**
 * Match a production rule pattern against a page subject.
 * If the pattern is a 12-digit account ID (with or without hyphens/spaces),
 * matches only standalone 12-digit tokens; otherwise case-insensitive substring.
 */
export function matchesProductionPattern(pattern, subject) {
  const raw = String(pattern ?? "").trim();
  if (!raw) return false;
  const normalizedPattern = normalizeAccountDigits(raw);
  if (/^\d{12}$/.test(normalizedPattern)) {
    return extractAwsAccountIds(subject).includes(normalizedPattern);
  }
  return String(subject ?? "").toLowerCase().includes(raw.toLowerCase());
}

/**
 * Test the first click's English text. Parenthetical counts and hints are
 * ignored. The caller still needs to verify the console, account and target.
 */
export function isDestructiveButtonLabel(label) {
  const cleaned = String(label ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s*\(\d+\)$/, "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return false;
  if (FIXED_DESTRUCTIVE_PHRASES.has(cleaned)) return true;

  const words = cleaned.split(" ");
  if (words.length <= 4 && DESTRUCTIVE_START_VERBS.has(words[0])) {
    return true;
  }
  return false;
}
