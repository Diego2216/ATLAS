# ATLAS Beta — release acceptance boundary (2026-12-14)
Candidate reviewed: 9bb4aefbc0d85f421a43b2f3dfe5178e829118a0. This is a status record, not a deployment authorization.
## Fresh verification
- GitHub tree comparison: original Core pins 29/29, original Cloudflare pins 16/16, candidate pins 22/22; no mismatches in these inventories. Inventories overlap; do not sum as unique files.
- Local Node v22.16.0 execution of cloudflare/tests/runtime-schema-review.test.mjs: 8 tests, 8 passed, 0 failed/cancelled/skipped/todo (128.68097 ms). Local hashes of schema review, tests and migration match da018bff0d1ecec1edd1d8d211533dc85e3ef49e, 6915364238da68de729b027c657417af466a6b4d and 5ceadd005098100e24f3ff0313770edbcbfc0155.
- Full preflight was NOT reexecuted: only three schema files available locally, direct Git access failed DNS. Previous recorded combined preflight remains historical.
- Active interface branch fca8c9e0a7c80c75760b781c9f4569e1cf033deb unchanged. Candidate workflow manual only; active workflow still push/pull_request. Repository reported public.
- Render preview: free, not suspended, autoDeploy=no. Configuration only, not uptime evidence. Official https://render.com/docs/free specifies idle spin-down and ephemeral filesystem on Free; it cannot establish continuous Node Core uptime or durable local SQLite.
- Browser access unavailable: originating connected browser context required. Cloudflare private quota and billing information remains unverified.
## Acceptance gates
1. Technical offline release: rerun exact full checkout using node --test scripts/atlas-zero-cost-build.test.mjs && node scripts/atlas-zero-cost-build.mjs && node --experimental-sqlite --test cloudflare/tests/runtime-schema-review.test.mjs. No Actions required. Do not expand scope by adding optional features while blocked.
2. Account readiness: operator supplies Cloudflare Free plan, account usage (Workers/Builds/D1), available cron capacity, and current Worker configuration. No secrets or tokens in screenshots. Review repository visibility and active workflow without automatic promotion.
3. Controlled technical cloud release: follow docs/ATLAS_CONTROLLED_RELEASE_CHECKLIST_20261214.md. Separate approval, initially disabled, one UTC day trial only, rollback/remove trigger and verify 96 distinct slots and actual metrics. No financial execution or market collection.
4. Independent Core: Render Free is preview only. Technical Worker sampling does not migrate the Core or establish continuous Core service. Durable storage and suitable continuous runtime (or separately accepted event-driven technical scope) must be designed and validated if the original 24/7 Core requirement is retained. No paid upgrade without user approval.
5. Final acceptance: all agreed gates evidenced; do not declare 100% from estimates, simulated results or point checks.
No branch reference moved, deployment, hosted migration, trigger, paid service, or real execution performed in this round.
