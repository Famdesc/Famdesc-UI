# Famdesc MVP technical audit

Date: 2026-12-15. Scope: `Famdesc-UI`, `famdesc-api`, `famdesc-app`, and the legacy `famdesc-backend`.

This is an evidence log, not a certification. Source code and local tests establish implementation and selected behavior; production settings and a full family pilot still need independent verification.

## Repository and deployment inventory

| Repository | Observed main commit | Role | Evidence and gap |
| --- | --- | --- | --- |
| Famdesc-UI | `48f582d` | Institutional website, waitlist and newsletter | No GitHub Actions workflow found locally. Public site at [famdesc.com](https://famdesc.com/) is reachable. |
| famdesc-api | `93c6e1e` | Active Worker API | Staging Worker, D1, R2, Images, email and chat bindings are declared in `wrangler.jsonc`; production has only environment variables there. Cloudflare dashboard configuration and backups remain unverified. |
| famdesc-app | `d86950d` | Active React application | Staging deploy script exists; production readiness and deployed version are unverified. No GitHub Actions workflow found locally. |
| famdesc-backend | local clone at `6d0eacb`, 15 commits behind origin | Legacy NestJS backend | Public repository is **not archived** (GitHub API, 2026-12-12). A `vercel.json` exists. Historical deployments exist; current Vercel deployment and secrets remain unverified. Do not change or archive until checked. Local legacy clone has pre-existing changes. |

GitHub showed five open Famdesc-UI dependency PRs (#89–#93) and no open PRs in the API or app on 2026-12-15. The Astro PR targets 6.4.2, below the 7.2.8 fix for the AVIF advisory. Current Cloudflare dashboard state remains unverified.

## Findings

| ID | Priority | Confirmed evidence | Impact and next verification |
| --- | --- | --- | --- |
| SEC-01 | P0 | Dependabot reports 29 open alerts for legacy `yarn.lock`: 22 high, 0 critical; packages include `tar`, `joi`, `multer`, and `js-yaml`. | Legacy exposure depends on whether its deployment, domain or secrets remain active. Check infrastructure before archiving. These alerts do not by themselves prove exposure in the active MVP. |
| SEC-02 | P0 | Local `npm audit --json` on Famdesc-UI reported 2 critical and 26 high on the second run; the first run reported 2 critical and 30 high. `astro` is affected by [GHSA-26w7-cxv4-gfx2](https://github.com/advisories/GHSA-26w7-cxv4-gfx2) when optimizing attacker-controlled AVIF; this static site does not accept AVIF at runtime. `cross-spawn` [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) concerns Windows batch command injection; the observed build environment is Linux. | These alerts do not establish an exploitable public runtime path, but build inputs and CI remain to be checked. Upgrade compatibly, test build and SEO, and avoid `npm audit fix --force`. Registry counts varied between requests. |
| SEC-03 | P0 | Local audits reported 4 high for famdesc-api and 3 high for famdesc-app, with 0 critical in both. Alerts include `wrangler`, `miniflare` and `ws` in development tooling. | Trace affected paths and upgrade compatible tooling; verify that production bundles do not include vulnerable server paths. |
| SEC-04 | P0 | `test/family-pilot-isolation.flow.spec.ts` passed 2 tests at `87b534c`, including direct-ID reads and mutations across trees and viewer-role restrictions. | Real R2 objects, direct chat attachments, invitation state matrix and concurrent mutations remain untested. |
| SEC-05 | P0 | `syncBetaAccess` previously selected accepted invitations without checking account status. Commit `54a7330` excludes suspended invitees and adds a regression test; staging Worker version `45c9d64a-c7b7-4dda-a98d-eaf1f5edc4c5` deployed. Commit `93c6e1e` additionally logs a sanitized failure stage and HTTP status; that logging change is in GitHub main but not deployed. Cron is configured for 15 minutes and provides the next retry opportunity. | Real policy removal, cron outcomes, deleted accounts, drift and alerting remain unverified. A deployed fix is not proof of revocation at the Access edge. |
| SEC-06 | P0 | App `7cf731d` clears previous-user drafts on confirmed session expiry, successful logout and account switch; network errors retain the same account's offline queue. | Unit coverage passes; test IndexedDB photos, failed logout and shared-browser transitions in a real browser. |
| SEO-01 | P0 | Previous `Meta.astro` alternate construction yielded incorrect localized paths. The source has been corrected for confirmed static page pairs; generated en/es/fr home and about HTML now shows reciprocal URLs matching canonicals. | Public home and Spanish home returned 200 with reciprocal canonical/hreflang on 2026-12-15; Search Console recrawl and dynamic translation pairs remain pending. |
| SEO-02 | P1 | Previous `robots.txt.ts` disallowed all but Googlebot and Yandex. The generated file now allows public crawling and points to the sitemap. | Public robots and sitemap returned 200 with expected contents; anonymous staging redirects to Access, but alternate deployment URLs remain unchecked. |
| OPS-01 | P0 | No workflow files found in the three active repositories. A recovery runbook now exists and a synthetic local D1 export/import drill passed; remote D1/R2 backup, full-schema restore and alerting remain unverified. | Establish deployment gates, backups and a restore drill before launch. Absence of files does not prove absence of dashboard automation. |
| PILOT-01 | P0 | One Playwright browser test now covers mocked account transition at `d86950d`; no full-stack family journey or k6 suite exists. | Three independent real families, activation/task metrics, mobile and slow-network results remain unverified. |

## Pricing note

Cloudflare [announced](https://developers.cloudflare.com/changelog/post/2026-12-08-r2-pricing-update/) that R2 Standard storage rises from USD 0.015 to 0.0185 per GB-month: 2027-01-01 for new pay-as-you-go subscriptions, 2027-03-15 for subscriptions started before 2027, and contract pricing at renewal. This is a 23.3% increase in the storage unit price. Other R2 rates and free egress are unchanged in that announcement. Check the account's actual subscription start date and usage before budgeting.

## Phase 2 dependency classification (2026-12-15)

The live npm audit endpoint returned 49 UI findings (2 critical, 26 high, 18 moderate, 3 low) at `255c8ec`, 4 high for API `54a7330`, and 3 high for app `7ba2913`. The JSON reports were held in `/tmp` during this run; counts and paths below are the durable summary. A sandboxed attempt first failed with npm registry DNS `EAI_AGAIN`; the successful requests used a bounded network retry.

| Package and path | Effective exposure | Action and residual risk |
| --- | --- | --- |
| UI `astro@4.13.2` → [AVIF RCE advisory](https://github.com/advisories/GHSA-26w7-cxv4-gfx2), fixed in 7.2.8 | The site has `output: "static"`; 27 AVIF files are in `src/images`, and the build optimizes committed AVIF assets. No user upload endpoint or external AVIF source was found in the UI source. `astro.config.mjs` allows `images.unsplash.com` as a remote image domain, but no external image URL passed to Astro's image optimizer was found in the inspected source. Runtime AVIF processing is not present in the static site. Vercel preview build inputs and CI policy remain unverified. | Restrict build inputs to reviewed commits and assess an Astro 7 migration with Starlight and other integrations. Open PR #92 proposes Astro 6.4.2 and is below the advisory fix. One critical audit alert remains; build-time exposure is not fully closed. |
| UI `astro`/`execa` and `tailwindcss`/`foreground-child` → `cross-spawn@7.0.3` → [Windows batch injection](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) | Build tooling only; current build host is Linux. | Commit `48f582d` pins `cross-spawn@7.1.1`. `npm ls` confirms both paths resolve to 7.1.1; build and SEO tests pass. Post-change audit has 1 critical, 26 high, 18 moderate, 3 low. |
| API `@cloudflare/vitest-plugin@1.4.10`/`wrangler@4.155.0` → `miniflare@5.20261023.2-beta` → `ws@8.21.0`; app `wrangler@4.155.0` → same path | Developer and local test tooling; no imports of these packages were found in active `src` code. Worker and Pages production bundles do not intentionally package this path. | npm proposes plugin 1.11.3 and Wrangler 4.172.1. An API upgrade attempt timed out before changing files; proposed Miniflare requires Node >=22.19 while this host has 22.18. Update Node/build image and rerun tests/audit. Four API and three app high alerts remain. |
| Legacy `famdesc-backend` | GitHub lists 15 historical deployments; latest production record is 2024-09-07. The declared Vercel homepage and that deployment URL returned 404 at `/` on 2026-12-15. GitHub Actions lists zero repository secrets. | Vercel project settings, environment variables, non-root routes and DNS remain unverified. Do not archive or assume inactive from root 404 alone. |

Five UI dependency PRs (#89–#93) were still open on 2026-12-15. None was merged in this phase. The Astro PR is insufficient for the AVIF fix; the others need separate compatibility checks.

## Phase 2 isolation and session findings

Commit `87b534c` adds direct-ID cross-tree checks for relationships, member profiles and avatars, private memories and images, chat/photo URLs, and invitation read/revoke paths. It also checks a viewer cannot mutate relationships or manage invitations. The full API suite passed 200 tests, including both isolation tests. This does not yet cover a real R2 object, direct chat attachments, concurrent writes, or every invitation state.

Commit `7cf731d` scopes pending chat drafts and navigation state to the authenticated account and removes the previous account's drafts after confirmed expiry, successful logout, or account switch. Network errors retain the same account's offline queue. The app passed 43 tests and a staging build; the change was deployed to staging. Commit `d86950d` adds one Playwright/Chrome browser test for two fictitious accounts against a mocked gateway; it passed locally. IndexedDB photo cleanup, failed logout and real gateway behavior still need browser verification.

Cloudflare Access policy mutation was deliberately not attempted. The logging change `93c6e1e` is not deployed and therefore no live logs are claimed. The available credentials do not expose a read-only policy inspection workflow in this audit, so actual removal of a suspended test account, prior Access session behavior, and cron retries remain **BLOCKED** pending an isolated test account and policy inspection. Do not use the founder account or administrator policy for this experiment.

## Changes made in this audit

| Repository and commit | Files | Reason | Verification | Remaining risk |
| --- | --- | --- | --- | --- |
| Famdesc-UI `0ca7b27` | Four audit reports | Record initial evidence and launch gate before changing application code | Source, GitHub and local test inventory | Reports must stay current as checks finish |
| Famdesc-UI `49d13ea` | `src/components/Meta.astro`, `src/utils/seoAlternates.ts`, `src/pages/robots.txt.ts`, `tests/seo-alternates.test.mjs` | Correct reciprocal localized links and public robots | SEO test and 71-page build passed | Home URLs and robots checked live; dynamic translations unverified |
| famdesc-api `54a7330` | `src/services/beta-access.service.ts`, `test/beta-invitations.flow.spec.ts` | Exclude suspended invitees from Access policy sync | Targeted 3 tests, full 199-test suite and typecheck passed; staging deployed | Edge policy and cron behavior unverified |
| Famdesc-UI `48f582d` | `package.json`, `package-lock.json` | Pin patched cross-spawn build dependency | Build, SEO tests and npm audit pass with one fewer critical alert | Astro AVIF build advisory remains |
| famdesc-api `87b534c` | `test/family-pilot-isolation.flow.spec.ts` | Add cross-tree direct-ID and viewer-role checks | 200 tests and typecheck pass | R2 and concurrent mutation matrix incomplete |
| famdesc-app `7cf731d` | `src/main.tsx`, `src/private-session.ts`, `src/clear-private-drafts.ts`, `tests/private-session.test.mjs` | Clear previous account's drafts on confirmed session transitions | 43 tests, typecheck and staging build pass; staging deployed | Browser IndexedDB and failed logout checks open |
| famdesc-api `93c6e1e` | `src/services/beta-access.service.ts`, `test/beta-invitations.flow.spec.ts` | Log sanitized Access sync failure stages | 200 tests and typecheck pass | Not deployed; live cron/logs unverified |
| famdesc-app `d86950d` | `playwright.config.ts`, `e2e/account-session.spec.ts`, `.gitignore`, package files | Add browser test of account transitions with mocked gateway | `npm run test:e2e`: 1 passed; 43 unit tests and typecheck pass | Full-stack flows still open |
| Famdesc-UI documentation (pending commit) | `RECOVERY-RUNBOOK.md` | Define backup, isolated restore, release record and rollback steps | Synthetic local D1 export/import returned one expected row | Remote D1, R2 and full schema not drilled |

## Evidence policy

Record commands, date, environment, test data class, result and limitations in [TEST-RESULTS.md](TEST-RESULTS.md). Never put real family data, access tokens, email lists or Cloudflare secrets in these documents.
