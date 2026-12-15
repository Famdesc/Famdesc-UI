# Famdesc MVP test results

Updated: 2026-12-15. A passing unit/integration test does not imply a complete production journey.

| Area | Environment and command / evidence | Result | Limit |
| --- | --- | --- | --- |
| Cross-family access | Local famdesc-api, `npx vitest run test/family-pilot-isolation.flow.spec.ts` | PASS: 1 file, 1 test | Two fictitious families and selected tree/people/memory/chat operations only. No live Cloudflare policy or R2 cross-family test. |
| API regression | famdesc-api, `npm test` on 2026-12-15 at `54a7330` | PASS: 44 files, 199 tests | Does not prove production deployment or all P0 acceptance criteria. |
| Access synchronization | `npx vitest run test/beta-invitations.flow.spec.ts`, 2026-12-15; staging deploy `45c9d64a-c7b7-4dda-a98d-eaf1f5edc4c5` | PASS: 3 tests; suspended invitee excluded from policy payload | Real policy, cron and Access edge revocation not verified. |
| App regression | famdesc-app, prior 2026-12-12 run `npm test` | PASS: 8 files, 8 tests | No browser end-to-end or mobile network test. |
| Dependency audit: UI | `npm audit --json`, 2026-12-12 | FAIL: second response 2 critical, 26 high, 18 moderate, 3 low; first response 2 critical, 30 high, 36 moderate, 2 low | Registry responses differed. Re-run and save full report before remediation. `npm audit --omit=dev` timed out. |
| Dependency audit: API | `npm audit --json`, 2026-12-12 | FAIL: 4 high, 0 critical | Report indicates Wrangler/Miniflare/test tooling; production exposure not yet classified. |
| Dependency audit: app | `npm audit --json`, 2026-12-12 | FAIL: 3 high, 0 critical | Report indicates Wrangler/Miniflare/ws tooling; production exposure not yet classified. |
| Dependency audit: legacy | `npm audit --json` on legacy `package-lock.json`, 2026-12-12 | FAIL: 4 critical, 22 high, 46 moderate, 7 low | Dependabot alerts concern a separate `yarn.lock`; Yarn audit was blocked by registry DNS failure. Deployment status unknown. |
| Legacy Dependabot | GitHub API, 2026-12-12 | 29 open, 22 high, 0 critical in `yarn.lock` | Does not show whether legacy code is deployed. |
| Localized SEO | `node --experimental-strip-types --test tests/seo-alternates.test.mjs`; `npm run build`; parsed generated en/es/fr home and about HTML; generated `robots.txt` | PASS locally: reciprocal static-page alternates and matching canonical URLs; unpaired hiring page emits no alternates; public robots allows crawling | Live deployment, dynamic route translations, staging nonindexing and Search Console recrawl remain unverified. |
| Live site | [famdesc.com](https://famdesc.com/) via web fetch | Reachable | Crawled page may lag current deploy; no complete SEO validation. |
| Full registration / recovery / photo / chat journey | Three independent families in staging | NOT RUN in this audit | Prior informal user trials are useful feedback, not a recorded acceptance suite. |
| Load / restore | k6 and backup drill | NOT RUN | No latency, error-rate or recovery claim can be made. |

## Next result records

For each run, append the date, commit/deployed version, environment, fictitious accounts, exact steps, pass/fail, logs without secrets, and cleanup. Track mobile device/browser and network conditions separately.
