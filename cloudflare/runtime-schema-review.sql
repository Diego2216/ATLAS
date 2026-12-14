-- Read-only preflight. Accept the reviewed migration or exact console formatting; no extra objects.
SELECT CASE
 WHEN NOT EXISTS (SELECT 1 FROM sqlite_schema WHERE lower(name) = 'technical_runtime_checks')
 THEN 'MIGRATION_REQUIRED'
 WHEN EXISTS (
  SELECT 1 FROM sqlite_schema WHERE type = 'table' AND name = 'technical_runtime_checks'
  AND sql IN ('CREATE TABLE technical_runtime_checks (
 slot INTEGER PRIMARY KEY NOT NULL CHECK(typeof(slot)=''integer'' AND slot BETWEEN 900000 AND 9007199254740991 AND slot % 900000 = 0),
 state TEXT NOT NULL CHECK(state IN (''INCOMPLETE'',''VERIFIED'',''FIXTURE_MISMATCH'',''UNAVAILABLE''))
)', 'CREATE TABLE technical_runtime_checks ( slot INTEGER PRIMARY KEY NOT NULL CHECK(typeof(slot)=''integer'' AND slot BETWEEN 900000 AND 9007199254740991 AND slot % 900000 = 0), state TEXT NOT NULL CHECK(state IN (''INCOMPLETE'',''VERIFIED'',''FIXTURE_MISMATCH'',''UNAVAILABLE'')) )')
 ) AND NOT EXISTS (
  SELECT 1 FROM sqlite_schema WHERE lower(tbl_name) = 'technical_runtime_checks' AND type <> 'table'
 ) THEN 'SCHEMA_MATCH'
 ELSE 'REVIEW_REQUIRED'
 END AS schema_state;
