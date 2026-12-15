# Famdesc recovery and release runbook

Updated: 2026-12-15. Scope: closed-beta preparation. This is a procedure, not evidence that production backup or rollback has been tested.

## Release record

Before every staging or production deployment, record the Git commit, environment, Wrangler/Pages deployment ID, D1 migration version, R2 bucket, operator and UTC time in the release log. Check the deployed version in Cloudflare's Deployments view or `wrangler deployments list --env staging` for the API. Build and test each active repository before publishing. Keep staging and production resource names separate. No repository currently has a verified CI gate; a successful local build is not an enforced branch rule.

## D1 backup and isolated restore

Cloudflare documents `wrangler d1 export <database> --remote --output <file>` and importing SQL with `wrangler d1 execute --file`. Export can block other requests while running, so schedule it and monitor availability. Store exports in a protected location outside Git; they contain personal and family data. [D1 import/export documentation](https://developers.cloudflare.com/d1/best-practices/import-export-data/).

Never import a backup into the active staging or production database during a drill. Create a **separate disposable D1 database** and verify migrations, row counts, foreign keys and selected synthetic records there. Record duration and any errors. A Worker code rollback does not roll back D1 or R2 state; verify schema compatibility before reverting code. [Workers version behavior](https://developers.cloudflare.com/workers/versions-and-deployments/).

### Completed local mechanics drill

On 2026-12-15, Wrangler 4.155.0 created a synthetic `restore_probe` table in an isolated local D1 under `/tmp/famdesc-restore-drill/source`. `wrangler d1 export DB --local --output /tmp/famdesc-restore-drill/backup.sql` succeeded. Importing the SQL into a second local D1 under `/tmp/famdesc-restore-drill/target` succeeded; `SELECT COUNT(*), MIN(marker)` returned one row and `synthetic-only`. No remote database or family data was touched. This does **not** prove that the full Famdesc schema, R2 references, or remote restore works.

## R2 media

The database backup does not contain image objects. Maintain a separate inventory and protected copy of `famdesc-memory-images-staging` and the future production bucket, preserving object keys, content type and integrity hashes. Reconcile D1 image references against the copied object inventory and test restoring a synthetic image to an isolated bucket. R2 copy and restore have **not** been configured or drilled. Avoid bucket locks until deletion and consent requirements have been reviewed; locks can prevent deletion of protected objects. [R2 bucket locks](https://developers.cloudflare.com/r2/buckets/bucket-locks/).

## Rollback

For the API Worker, inspect the previous deployment and use Cloudflare's **Deployments → Rollback** or `wrangler rollback <VERSION_ID> --env staging` only after checking D1 migration compatibility. A rollback sends traffic to the selected Worker version; D1/R2 data remains current. [Workers rollback documentation](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/).

For the Pages app, identify the last known good deployment in **Workers & Pages → project → Deployments**. Cloudflare permits rollback of an eligible production Pages deployment in the dashboard; preview deployments are not rollback targets. Test the exact staging project workflow separately before relying on it. [Pages rollback documentation](https://developers.cloudflare.com/pages/configuration/rollbacks/).

After any rollback, check health, login, tree isolation, memory access, media display, messaging and Access synchronization. Record the version actually serving traffic and keep a support contact available.

## Release gate still open

The beta is not recovery-ready until a protected backup schedule exists, a complete D1 schema restore and R2 media restore have passed on disposable resources, failure alerts are delivered, and a versioned rollback has been exercised without losing permissions or media.
