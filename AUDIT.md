# Famdesc MVP technical audit

Date: 2026-12-15. Scope: `Famdesc-UI`, `famdesc-api`, `famdesc-app`, and the legacy `famdesc-backend`.

This is an evidence log, not a certification. Source code and local tests establish implementation and selected behavior; production settings and a full family pilot still need independent verification.

## Repository and deployment inventory

| Repository | Observed main commit | Role | Evidence and gap |
| --- | --- | --- | --- |
| Famdesc-UI | `49d13ea` | Institutional website, waitlist and newsletter | No GitHub Actions workflow found locally. Public site at [famdesc.com](https://famdesc.com/) is reachable. |
| famdesc-api | `54a7330` | Active Worker API | Staging Worker, D1, R2, Images, email and chat bindings are declared in `wrangler.jsonc`; production has only environment variables there. Cloudflare dashboard configuration and backups remain unverified. |
| famdesc-app | `7ba2913` | Active React application | Staging deploy script exists; production readiness and deployed version are unverified. No GitHub Actions workflow found locally. |
| famdesc-backend | local clone at `6d0eacb`, 15 commits behind origin | Legacy NestJS backend | Public repository is **not archived** (GitHub API, 2026-12-12). A `vercel.json` exists. Active deployments and secrets are unverified. Do not change or archive until checked. Local legacy clone has pre-existing changes. |

GitHub showed five open Famdesc-UI dependency PRs (#89–#93) and no open PRs in the API or app on 2026-12-15. The Astro PR targets 6.4.2, below the 7.2.8 fix for the AVIF advisory. Current Cloudflare dashboard state remains unverified.

## Findings

| ID | Priority | Confirmed evidence | Impact and next verification |
| --- | --- | --- | --- |
| SEC-01 | P0 | Dependabot reports 29 open alerts for legacy `yarn.lock`: 22 high, 0 critical; packages include `tar`, `joi`, `multer`, and `js-yaml`. | Legacy exposure depends on whether its deployment, domain or secrets remain active. Check infrastructure before archiving. These alerts do not by themselves prove exposure in the active MVP. |
| SEC-02 | P0 | Local `npm audit --json` on Famdesc-UI reported 2 critical and 26 high on the second run; the first run reported 2 critical and 30 high. `astro` is affected by [GHSA-26w7-cxv4-gfx2](https://github.com/advisories/GHSA-26w7-cxv4-gfx2) when optimizing attacker-controlled AVIF; this static site does not accept AVIF at runtime. `cross-spawn` [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) concerns Windows batch command injection; the observed build environment is Linux. | These alerts do not establish an exploitable public runtime path, but build inputs and CI remain to be checked. Upgrade compatibly, test build and SEO, and avoid `npm audit fix --force`. Registry counts varied between requests. |
| SEC-03 | P0 | Local audits reported 4 high for famdesc-api and 3 high for famdesc-app, with 0 critical in both. Alerts include `wrangler`, `miniflare` and `ws` in development tooling. | Trace affected paths and upgrade compatible tooling; verify that production bundles do not include vulnerable server paths. |
| SEC-04 | P0 | `test/family-pilot-isolation.flow.spec.ts` passed (1 test). It denies cross-tree people, memories and chat access before and after an invitation and removal. | Coverage is narrower than all resource-ID endpoints, photos, profiles and concurrent mutation paths. Extend the authorization matrix before claiming full isolation. |
| SEC-05 | P0 | `syncBetaAccess` previously selected accepted invitations without checking account status. Commit `54a7330` excludes suspended invitees and adds a regression test; staging Worker version `45c9d64a-c7b7-4dda-a98d-eaf1f5edc4c5` deployed. It still returns false on remote failures; cron is configured for 15 minutes. | Real policy removal, cron outcomes, deleted accounts, drift and alerting remain unverified. A deployed fix is not proof of revocation at the Access edge. |
| SEC-06 | P0 | App logout clears chat cache and private session drafts after a successful logout call. Session-expired handling clears chat cache but not all private drafts. | Test account switching and failed logout on a shared device. Clear private state on every account transition; do not lose an offline outbox silently without an explicit product decision. |
| SEO-01 | P0 | Previous `Meta.astro` alternate construction yielded incorrect localized paths. The source has been corrected for confirmed static page pairs; generated en/es/fr home and about HTML now shows reciprocal URLs matching canonicals. | Local fix verified; live deployment and Search Console recrawl remain pending. Dynamic routes without confirmed translation pairs omit hreflang. |
| SEO-02 | P1 | Previous `robots.txt.ts` disallowed all but Googlebot and Yandex. The generated file now allows public crawling and points to the sitemap. | Local fix verified; live robots response and staging nonindexing remain pending. |
| OPS-01 | P0 | No workflow files found in the three active repositories. No backup/restore runbook or verified alerting was found in this pass. | Establish deployment gates, backups and a restore drill before launch. Absence of files does not prove absence of dashboard automation. |
| PILOT-01 | P0 | No Playwright or k6 suites found in active repositories. The existing isolation test covers a simulated two-family path. | Three independent real families, activation/task metrics, mobile and slow-network results remain unverified. |

## Pricing note

Cloudflare [announced](https://developers.cloudflare.com/changelog/post/2026-12-08-r2-pricing-update/) that R2 Standard storage rises from USD 0.015 to 0.0185 per GB-month: 2027-01-01 for new pay-as-you-go subscriptions, 2027-03-15 for subscriptions started before 2027, and contract pricing at renewal. This is a 23.3% increase in the storage unit price. Other R2 rates and free egress are unchanged in that announcement. Check the account's actual subscription start date and usage before budgeting.

## Changes made in this audit

| Repository and commit | Files | Reason | Verification | Remaining risk |
| --- | --- | --- | --- | --- |
| Famdesc-UI `0ca7b27` | Four audit reports | Record initial evidence and launch gate before changing application code | Source, GitHub and local test inventory | Reports must stay current as checks finish |
| Famdesc-UI `49d13ea` | `src/components/Meta.astro`, `src/utils/seoAlternates.ts`, `src/pages/robots.txt.ts`, `tests/seo-alternates.test.mjs` | Correct reciprocal localized links and public robots | SEO test and 71-page build passed | Live crawl and dynamic translations unverified |
| famdesc-api `54a7330` | `src/services/beta-access.service.ts`, `test/beta-invitations.flow.spec.ts` | Exclude suspended invitees from Access policy sync | Targeted 3 tests, full 199-test suite and typecheck passed; staging deployed | Edge policy and cron behavior unverified |

## Evidence policy

Record commands, date, environment, test data class, result and limitations in [TEST-RESULTS.md](TEST-RESULTS.md). Never put real family data, access tokens, email lists or Cloudflare secrets in these documents.
