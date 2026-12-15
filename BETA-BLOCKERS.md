# Closed beta blockers and dependencies

Updated: 2026-12-15. Target: 2026-12-25. Status is based on [AUDIT.md](AUDIT.md) and [TEST-RESULTS.md](TEST-RESULTS.md).

| Priority | Work item | Dependency / completion evidence | Status |
| --- | --- | --- | --- |
| P0 | Classify and remediate active-repository dependency alerts, especially Famdesc-UI's two reported critical alerts | Classify build-time applicability; upgrade without forced breaking changes; build and regression checks | Open |
| P0 | Determine whether legacy backend has live deployment, routes or secrets; revoke and archive only after proving independence | Cloudflare/Vercel/domain inventory and secret review | Open |
| P0 | Complete cross-family authorization matrix for tree IDs, people, memories, photos, profiles, chat and mutations | Independent fictitious accounts; denied reads and writes; isolated test suite | Partially verified |
| P0 | Verify beta invitation capacity and Access synchronization under concurrency, expiry, revocation and inactive accounts | Suspended-invitee regression passes and fix deployed to staging; simulated concurrency plus real policy/cron logs, retry and drift handling remain | Partially verified |
| P0 | Verify logout and account-switch private-data cleanup | Shared-device tests including offline drafts, failed logout and expired session | Open |
| P0 | Correct and verify localized `canonical` / `hreflang`, sitemap and robots | Built en/es/fr home/about pairs pass locally; live crawl, dynamic routes and Search Console recrawl pending | In progress |
| P0 | Finish three-family pilot and essential journey checklist | Real participants using separate trees; consented test records; pass/fail log | Open |
| P0 | Establish backup/restore and release gates | D1/R2 restore drill, CI, deploy version record and rollback procedure | Open |
| P1 | Controlled 10/25/50-user load runs | Isolated non-email test environment, budget cap, p50/p95/errors/cost results | Not started |
| P1 | Validate recent chat and photo UX on mobile/slow network | Measured manual results for mentions, gestures, offline queues, account switch | Open |
| P1 | Audit waitlist → invitation → activation, newsletter consent and unsubscribe | Fictitious records plus production flow checks without real bulk mail | Open |
| P1 | Verify production/staging resource separation and nonindexing | Dashboard inventory, bindings, Access policy, noindex/robots response | Open |
| P2 | Propose text posts, follows, chronological feed, blocking/reporting | Privacy model separated from family memories; no implementation before P0 closure | Deferred |

## Execution order

1. Save audit evidence and classify production exposure.
2. Fix confirmed security/SEO defects in small commits, with tests.
3. Run the complete fictitious-family journey and the three-family pilot.
4. Perform controlled load and restore drills.
5. Reassess launch gate in [CHRISTMAS-READINESS.md](CHRISTMAS-READINESS.md).

Avoid real bulk email and destructive load tests. No public launch is authorized by this plan.
