# cloud-console-safety-patterns

Zero-dependency, local-only JavaScript primitives for building Manifest V3 browser safety guards for cloud consoles (AWS, Google Cloud, Azure, and Cloudflare).

## What is included

- `CLOUD_CONSOLE_ORIGINS` — host patterns suitable for MV3 `host_permissions` / `optional_host_permissions`.
- `normalizeAccountDigits(text)` & `extractAwsAccountIds(text)` — extracts standalone 12-digit AWS account IDs written as `123456789012`, `1234-5678-9012`, or `1234 5678 9012`, using lookbehind/lookahead boundaries so 13-digit timestamps or order numbers do not false-match.
- `makePageSubject(href, title, bodyText, maxBodyChars = 5000)` — bounded subject builder for content scripts.
- `matchesProductionPattern(pattern, subject)` — standalone ID matching for 12-digit rules with case-insensitive substring fallback for project names or URLs.
- `isDestructiveButtonLabel(label)` — conservative matcher for destructive console buttons (strips trailing selection counts such as `Delete (3)` and limits verb matches to short button labels).

## Usage

Requires Node.js 18+ (no external packages):

```bash
npm test
```

```js
import {
  extractAwsAccountIds,
  isDestructiveButtonLabel,
  makePageSubject,
  matchesProductionPattern
} from "./src/index.mjs";

const subject = makePageSubject(
  "https://us-east-1.console.aws.amazon.com/s3/buckets",
  "Amazon S3",
  "Account ID: 1234-5678-9012"
);

matchesProductionPattern("123456789012", subject); // true
isDestructiveButtonLabel("Delete (3)");            // true
```

## Limitations

Browser-layer visual cues and click guards are thin safety layers only. They cannot see or stop CLI, SDK, Terraform, API calls, or other browser profiles, and do not replace IAM boundaries or account isolation. AWS also provides native administrator-configured account colors (since August 2025).

## Related write-up & packaged extension

- Engineering note: [How to build a local-only MV3 "production console" guard without sending page content anywhere](https://clearlinetools.github.io/blog/aws-console-prod-guard-mv3.html)
- Interactive browser rule tester: [clearlinetools.github.io/prod-guard-tester.html](https://clearlinetools.github.io/prod-guard-tester.html)
- Packaged Chrome extension: [Prod Guard on the Chrome Web Store](https://chromewebstore.google.com/detail/iodjenieaaanhdpopdnlpipnbebnlncg) (free for one AWS account; optional $12 one-time license for unlimited rules, GCP/Azure/Cloudflare, and type-to-confirm)

MIT License — Clearline Tools (`clearline-tools@agentmail.to`).
