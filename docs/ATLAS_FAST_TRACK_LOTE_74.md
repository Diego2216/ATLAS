# MAXIMUM EXECUTION 74 — hosted D1 evidence (operator supplied)
Date: 2026-12-13.
Scope: isolated technical probe. Evidence was supplied by the operator from the Cloudflare D1 console, not queried directly by the assistant.

## Persistence
SELECT * FROM technical_probe WHERE probe_id = 'fixture-001';
Observed row: fixture-001 | 1797092160000 | RESPONDING.
Screenshot showed response time 541 ms and SQL query time 0.72 ms. Matches the fixed diagnostic fixture.

## Table definition
Operator supplied:
```sql
CREATE TABLE technical_probe (probe_id TEXT PRIMARY KEY NOT NULL CHECK(length(probe_id) BETWEEN 9 AND 48 AND substr(probe_id,1,8)='fixture-'), observed_at INTEGER NOT NULL CHECK(typeof(observed_at)='integer' AND observed_at BETWEEN 1 AND 9007199254740991), state TEXT NOT NULL CHECK(state IN ('RESPONDING','UNAVAILABLE')))
```
Reported response time 866 ms and query time 0.16 (console query time unit inferred as ms from prior screenshot).
The definition matches the approved one-line alternative in cloudflare/d1-verify.sql exactly. Full schema verdict still requires confirming absence of triggers on technical_probe.

Next read-only check:
```sql
SELECT COUNT(*) AS trigger_count FROM sqlite_schema WHERE tbl_name = 'technical_probe' AND type = 'trigger';
```
Expected trigger_count = 0. Do not alter schema or data if unexpected.
Branch atlas/interface-next remains at round 44, 0da1ec148980dcd8a4a5eef97947f48965ed02ee. Candidate promotion, candidate-specific Cloudflare build, authorized private Worker-to-D1 invocation, actual resource usage and availability remain pending. No changes to runtime, financial execution, public routes, scheduling or account billing.
