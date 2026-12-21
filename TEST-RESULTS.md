# Famdesc MVP test results

Updated: 2026-12-21. A passing unit/integration test does not imply a complete production journey.

## December 21 verification

| Area | Evidence | Result and limit |
| --- | --- | --- |
| Staging D1 invitation email migration | `wrangler d1 migrations list famdesc-api-staging --remote --env staging`; read-only `SELECT name FROM d1_migrations WHERE name LIKE '0033%'` | `0033_beta_invitation_email.sql` is recorded in the remote staging database; no migration was applied during this check. This does not prove email delivery or API/App version compatibility. |
| Staging App deployment | `wrangler pages deployment list --project-name famdesc-app-staging` | Latest listed Pages source was `018035e` from December 17. Onboarding commit `865d29f` is in `staging/tree-experience` and has not been deployed. |
| Staging API deployment | `wrangler deployments list --env staging` | Latest listed Worker version was `c84db99d-a7fb-4401-b56f-8cec2dbbd870` from December 17. Wrangler's direct-upload record did not establish the corresponding Git SHA. |
| Staging invitation status and edge smoke | Read-only aggregate query of `beta_invitations.email_status`; anonymous `GET /health` and app root | One invitation is `pending` and four are `sent` in D1. No addresses or tokens were read. API health returned 200; the app redirected an anonymous request to Access (302). A `sent` status records provider acceptance, not inbox receipt. |
| Contextual onboarding | `npm run typecheck`, `npm test`, `npm run build:staging`, `npm run test:e2e` in `famdesc-app` | 48 unit tests and 21 browser tests passed locally. The new paths prefer a received tree invitation and guide an owner through adding and connecting a first relative. Browser tests use a mocked gateway; no staging family journey was claimed. |
| Synthetic family pilot | Local `famdesc-api`: `npm test -- test/family-pilot-isolation.flow.spec.ts` and `npm test -- test/beta-invitations.flow.spec.ts test/tree-invitations.flow.spec.ts`; `npm run typecheck` | PASS: 2 isolation tests and 10 invitation tests. Three fictional owners have separate trees; a fictional guest accepts two tree invitations, cannot access the third tree, and retains access to one tree after removal from the other. Addresses use `example.test`; no email was sent. This does not validate Cloudflare PIN, inbox delivery, R2 or the real staging journey. |

The December 20 Beta Status report predates these checks and still describes the App as 43 tests. The newsletter send was reported by the owner; this audit did not read the private delivery sheet or recipient mailboxes. The introductory interactive tour remains proposed, not implemented.

| Area | Environment and command / evidence | Result | Limit |
| --- | --- | --- | --- |
| Cross-family access | Local famdesc-api, `npx vitest run test/family-pilot-isolation.flow.spec.ts` | PASS: 1 file, 2 tests after `87b534c` | Direct-ID checks now cover relations, profiles, memory/image, chat photo and invitations; real R2 and concurrent writes not tested. |
| API regression | famdesc-api, `npm test` on 2026-12-15 at `93c6e1e` | PASS: 44 files, 200 tests after `87b534c` | Does not prove production deployment or all P0 acceptance criteria. |
| Access synchronization | `npx vitest run test/beta-invitations.flow.spec.ts`, 2026-12-15; staging deploy `45c9d64a-c7b7-4dda-a98d-eaf1f5edc4c5` | PASS: 3 tests; suspended invitee excluded from policy payload | Real policy, cron and Access edge revocation not verified. |
| App regression | famdesc-app, `npm test`, `npm run typecheck`, `npm run build:staging` at `7cf731d` | PASS: 43 tests, types and staging build; deployed to staging at `b837dfca.famdesc-app-staging.pages.dev` | IndexedDB cleanup and account switch in a real browser remain unverified. |
| Browser E2E foundation | famdesc-app `d86950d`, `npm run test:e2e`, Chrome local and mocked API, 2026-12-15 | PASS: 1 test, login A → logout → login B, previous drafts absent | No real Access, email, D1, R2 or multi-family journey. |
| Dependency audit: UI | `npm audit --json` and `npm ls cross-spawn`, 2026-12-15 at `48f582d` | FAIL: 1 critical (Astro), 26 high, 18 moderate, 3 low; `cross-spawn@7.1.1` confirmed in both dependency paths | Astro build input/preview exposure and major upgrade remain open. |
| Dependency audit: API | `npm audit --json`, 2026-12-15 | FAIL: 4 high, 0 critical | Wrangler/Miniflare/ws only in developer and test dependency path; no active source import. Upgrade attempt timed out; proposed Miniflare requires Node >=22.19, host is 22.18. |
| Dependency audit: app | `npm audit --json`, 2026-12-15 | FAIL: 3 high, 0 critical | Wrangler/Miniflare/ws only in developer tool path; no active source import. |
| Dependency audit: legacy | `npm audit --json` on legacy `package-lock.json`, 2026-12-12 | FAIL: 4 critical, 22 high, 46 moderate, 7 low | Dependabot alerts concern a separate `yarn.lock`; Yarn audit was blocked by registry DNS failure. Historical GitHub deployment exists; current Vercel project state and non-root routes unknown. |
| Legacy Dependabot | GitHub API, 2026-12-12 | 29 open, 22 high, 0 critical in `yarn.lock` | Does not show whether legacy code is deployed. |
| Localized SEO | `node --experimental-strip-types --test tests/seo-alternates.test.mjs`; `npm run build`; parsed generated en/es/fr home and about HTML; generated `robots.txt` | PASS locally: reciprocal static-page alternates and matching canonical URLs; unpaired hiring page emits no alternates; public robots allows crawling | Live home URLs and robots verified separately below; dynamic route translations and Search Console recrawl remain unverified. |
| Live site | [famdesc.com](https://famdesc.com/) via web fetch | Reachable | Direct GET on 2026-12-15: public home, Spanish home, robots and sitemap returned 200; reciprocal home canonical/hreflang and permissive robots confirmed. Other URLs and Search Console recrawl remain unverified. |
| Access sync failure logging | Targeted 3-test suite and full 200-test API suite at `93c6e1e` | PASS: failed policy GET emits stage and HTTP status without token | Code not deployed; real cron and alert destination unverified. |
| Access edge revocation | Real `Famdesc App Staging` policy, Leidis account, fresh private browser, 2026-12-15–16 | PARTIAL: temporarily removed her address from `Famdesc MVP Testers`; Cloudflare returned success and a read-back showed five remaining entries. No PIN arrived during the removal. Restored her address; read-back confirmed six entries, including hers. A later PIN arrived on 2026-12-16. | The delivery pattern supports the Access policy effect, but a completed login before and after removal, active-session behavior, API revocation and automated beta-sync remain unverified. |
| Private staging gate | Anonymous GET `https://app-staging.famdesc.com/`, 2026-12-15 | PASS: 302 to Cloudflare Access login with private no-store response | Does not prove authenticated authorization or absence of indexing through alternate Pages URLs. |
| Full registration / recovery / photo / chat journey | Three independent families in staging | NOT RUN in this audit | Prior informal user trials are useful feedback, not a recorded acceptance suite. |
| Local D1 restore mechanics | Wrangler 4.155.0, two disposable local D1 databases in `/tmp`, export/import and count query, 2026-12-15 | PASS: one synthetic row restored exactly once | Full Famdesc schema, remote D1, R2 and rollback not tested. |
| Load / complete restore | k6 and remote backup drill | NOT RUN | No latency, error-rate or recovery claim can be made. |

## Next result records

For each run, append the date, commit/deployed version, environment, fictitious accounts, exact steps, pass/fail, logs without secrets, and cleanup. Track mobile device/browser and network conditions separately.

## Manual Cloudflare Access revocation protocol (partially exercised)

The owner authorized real policy changes and a temporary test with Leidis on 2026-12-15. Her address was removed only from `Famdesc MVP Testers` and restored after the fresh-session check. No account was suspended and no active-session or API check was performed. Future runs should use a disposable **non-founder** account and a reversible staging policy entry. Record UTC timestamps and redact emails, JWTs and cookies from screenshots/logs.

1. In Zero Trust → Access → Applications → **Famdesc App Staging**, record the application ID, current policy IDs and allowed test address. Confirm the test address can open the app and its own tree only.
2. In the Famdesc admin flow, suspend that test account. Record the account ID and time.
3. Run the documented staging Access sync or wait for its 15-minute cron. In Cloudflare Access policy **Famdesc MVP Testers**, confirm the test address has been removed; record policy revision and sync logs or failure.
4. In a fresh private browser session, confirm Access rejects the address. In the already-open session, test whether Access and the API deny access immediately or only after the existing Access token expires. Record the observed delay; do not infer immediate revocation from a policy edit.
5. Repeat with a disposable pending invitation that expires or is revoked, then with a test account deletion. Check policy entries, registration and existing session behavior separately.
6. Restore the test state only if approved. Force one controlled sync failure in an isolated test configuration to verify error logs, retry and alerting. Do not interrupt the live staging policy for other testers.

Until the restored login and remaining observations exist, the full Access acceptance criterion remains open.
