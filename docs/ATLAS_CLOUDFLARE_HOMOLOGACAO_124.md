# Round 124 — Cloudflare technical-only preflight (2026-12-13)
Status: preparation, NOT authorized or activated. Baseline candidate dfd5418a75c0093dddbe3d2df23bb9e2c5f54983; active worker and Wrangler configuration remain unchanged. No branch ref update.
## Verified public plan limits
Cloudflare Workers Free: 100,000 requests/day, 10 ms CPU per Cron invocation, 5 Cron triggers/account. D1: 5 million rows read/day, 100,000 rows written/day, 5 GB account storage, 10 databases. Limits are account-wide; actual plan and available headroom not confirmed. D1 rejects queries when free limits are exceeded; no automatic upgrade authorized.
Sources (consulted 2026-12-13):
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/d1/platform/pricing/
- https://developers.cloudflare.com/workers/configuration/cron-triggers/
- https://developers.cloudflare.com/workers/runtime-apis/handlers/scheduled/
## Nominal workload, not measured
15-minute UTC interval = 96 scheduled invocations/day, 2880 per 30 days. Existing offline schedule gate performs a claim INSERT, fixed fixture SELECT (injected), observation INSERT and confirmation SELECT: four SQL calls per successful fresh slot, nominally 192 point-read rows and 192 inserted rows/day before provider accounting, conflicts, indexes, scans or additional queries. Duplicate delivery still consumes invocation and claim query. Two tables would grow by 192 rows/day; retention currently only previews eligible rows, never deletes. No guaranteed spending or quota cap. Measure D1 meta.rows_read/rows_written and Worker CPU in actual authorized test. Keep at least one Cron slot available, confirm shared account usage.
## Activation prerequisites
1. Confirm account Workers plan Free, current Cron count below five, shared D1 reads/writes/storage and remaining Workers Builds allowance; do not upgrade or enter payment details.
2. Prepare a separate technical runtime adapter for scheduled handler; existing candidates explicitly synthetic, not runtime-ready. Distinguish live observations from synthetic reports, preserve fixed fixture and minimal state fields. No market collector, orders, account data, external notifications or public URLs.
3. Test with local D1 adapter and controlled clock. Validate duplicate delivery, missing fixture, failure, interrupted claim, missing DB, stale evidence; confirm CPU via real authorized test rather than SQLite timings.
4. Prepare explicit migration review for 0002 and 0003, inspect D1 schema first, avoid modifying existing technical_probe fixture. Apply only after separate approval; no deletion. Do not activate indefinite retention without a separately approved policy.
5. Review exact commit diff and run pinned offline runner plus original build checks; no Actions rerun. Upload candidate version without promotion; verify successful build and unchanged routes. Obtain authorization before promoting and activating one Cron.
6. After authorization, validate actual scheduled events, D1 row counts, usage and CPU. Compare 96 UTC slots during a complete day, report missing observations separately; no claim of continuous availability. Verify no public route, no financial execution and no browser dependency for technical probe only.
## Rollback
Remove the single Cron through the managed Wrangler configuration after authorized review; verify propagation (may take up to 15 minutes per documentation). Restore previous Worker version, confirm private settings and no scheduled events beyond propagation; preserve D1 records and schema, do not drop tables. If plan, shared quota, CPU, storage, or deployment state cannot be verified, remain disabled. No artificial keepalive.
## Remaining blockers
No authenticated Cloudflare account metrics available in this session. No live scheduled handler, no remote migration, no trigger. Render Core, full ATLAS 24/7 and published front integration remain separate and unvalidated. This document alone changes no behavior. No tests reexecuted in this round.
