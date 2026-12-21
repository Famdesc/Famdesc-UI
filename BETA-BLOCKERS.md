# Closed beta blockers and dependencies

Updated: 2026-12-21. Target: 2026-12-25. Status is based on [AUDIT.md](AUDIT.md) and [TEST-RESULTS.md](TEST-RESULTS.md).

| Priority | Work item | Dependency / completion evidence | Status |
| --- | --- | --- | --- |
| P0 | Classify and remediate active-repository dependency alerts, especially Famdesc-UI's two reported critical alerts | `cross-spawn` patched in `48f582d`. Astro's AVIF advisory remains in the institutional site build path; it requires Astro >=7.2.8 and Sharp >=0.35.4. The December 21 upgrade attempt found that current Tailwind integration is incompatible with Astro 7, some new dependencies need Node >22.18, and npm exited internally during installation. No dependency change was committed or deployed. Use a newer Node, migrate Tailwind integration, then run build, SEO and visual checks. Static public runtime has no known untrusted AVIF upload path. | Build-tool upgrade open; no known beta runtime path |
| P0 | Determine whether legacy backend has live deployment, routes or secrets; revoke and archive only after proving independence | Owner confirmed on December 21 that the old backend retains no routes or files; `Famdesc/famdesc-backend` was archived on GitHub (read-only). Independent verification of external Vercel configuration and old secrets remains outstanding. | Archived; external inventory pending |
| P0 | Complete cross-family authorization matrix for tree IDs, people, memories, photos, profiles, chat and mutations | Direct-ID regression at API `87b534c` covers relationships, profiles, memories, images, chat and invitations; real R2, direct attachments and races remain | Partially verified |
| P0 | Verify beta invitation capacity and Access synchronization under concurrency, expiry, revocation and inactive accounts | Staging D1 migration 0033 is recorded as applied; suspended-invitee regression passes and fix deployed to staging; temporary real policy removal and restoration confirmed, with a later PIN delivered after restoration. API code SHA and current email delivery behavior are not independently verified; simulated concurrency plus cron logs, retry and drift handling remain | Partially verified |
| P0 | Verify logout and account-switch private-data cleanup | Account-scoped cleanup implemented in app `7cf731d`, 43 tests pass, staging deployed; browser IndexedDB and failed logout checks remain | Partially verified |
| P0 | Correct and verify localized `canonical` / `hreflang`, sitemap and robots | Public home and Spanish home returned 200 with reciprocal canonical/hreflang; robots and sitemap returned 200; dynamic routes and Search Console recrawl remain | Partially verified |
| P0 | Finish three-family pilot and essential journey checklist | App has 21 passing mocked browser journeys as of December 21, including contextual onboarding. Complete staging journeys and three independent families still need recorded results | Open |
| P0 | Establish backup/restore and release gates | Synthetic local D1 export/import passed and runbook written; full schema, remote D1/R2, CI gate and rollback drill remain | Partially verified |
| P1 | Controlled 10/25/50-user load runs | Isolated non-email test environment, budget cap, p50/p95/errors/cost results | Not started |
| P1 | Validate recent chat and photo UX on mobile/slow network | Measured manual results for mentions, gestures, offline queues, account switch | Open |
| P1 | Audit waitlist → invitation → activation, newsletter consent and unsubscribe | Fictitious records plus production flow checks without real bulk mail | Open |
| P1 | Verify production/staging resource separation and nonindexing | Dashboard inventory, bindings, Access policy, noindex/robots response | Open |
| P1 | Reduce daily PIN prompts for invited testers | Review application, `Famdesc MVP Testers` policy and global Access session durations. Propose seven days for the closed beta; test both a returning login and revocation of an active session. No Access duration was changed on December 21. | Open |
| P2 | Propose text posts, follows, chronological feed, blocking/reporting | Privacy model separated from family memories; no implementation before P0 closure | Deferred |

## Execution order

1. Save audit evidence and classify production exposure.
2. Fix confirmed security/SEO defects in small commits, with tests.
3. Run the complete fictitious-family journey and the three-family pilot.
4. Perform controlled load and restore drills.
5. Reassess launch gate in [CHRISTMAS-READINESS.md](CHRISTMAS-READINESS.md).

Avoid real bulk email and destructive load tests. No public launch is authorized by this plan.
