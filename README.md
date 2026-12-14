# cloud-console-safety-patterns

Zero-dependency, local-only JavaScript primitives for building Manifest V3 browser safety guards for cloud consoles (AWS, Google Cloud, Azure, and Cloudflare).

## Which click would ask for confirmation?

Try the [interactive example](https://clearlinetools.github.io/prod-guard-tester.html#confirm) or run `npm run examples` with Node.js 18 or later. No package installation, credentials or cloud account needed. [36 examples with expected outputs](examples/first-click.json) cover 12 account checks and 24 button labels. All inputs are synthetic.

| Sample with a matching rule and confirmation enabled | First click |
| --- | --- |
| `Terminate instances (2)` | Ask. The number in parentheses is ignored. |
| `Delete selected database snapshots` | Ask. The verb starts a label of four words. |
| `Delete all selected database snapshots` | Pass through. Five words exceed the limit. |
| `Remove` / `Remove role` | Ask for the first, pass through the second. `Remove` requires an exact match. |
| `削除` | Pass through. The example uses English labels. |

Passing through means this check does not add a prompt. A short text rule like `prod` also matches `nonprod`. Prefer the full account ID when possible. The matcher sees text and cannot verify which account is active. These are first-click examples, with no other confirmation already in progress.

The December 2026 update recognizes standalone `Remove` and ignores parenthetical hints. Run `npm test` to check the examples before using an updated copy.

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
- [Prod Guard by Clearline Tools on the Chrome Web Store](https://chromewebstore.google.com/detail/iodjenieaaanhdpopdnlpipnbebnlncg?utm_source=github&utm_medium=referral&utm_campaign=e002_patterns) offers one AWS rule free. A $12 one-time license adds unlimited rules, Google Cloud, Azure, Cloudflare and optional typed confirmation. This MIT project runs independently of the extension.

MIT License — Clearline Tools (`clearline-tools@agentmail.to`).
