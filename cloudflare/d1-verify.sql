-- Read-only verification: accept only the migration or the approved console format.
SELECT CASE WHEN EXISTS (
  SELECT 1 FROM sqlite_schema
  WHERE type = 'table' AND name = 'technical_probe'
  AND sql IN ('CREATE TABLE technical_probe (
  probe_id TEXT PRIMARY KEY NOT NULL CHECK(length(probe_id) BETWEEN 9 AND 48 AND substr(probe_id,1,8)=''fixture-''),
  observed_at INTEGER NOT NULL CHECK(typeof(observed_at)=''integer'' AND observed_at BETWEEN 1 AND 9007199254740991),
  state TEXT NOT NULL CHECK(state IN (''RESPONDING'',''UNAVAILABLE''))
)', 'CREATE TABLE technical_probe (probe_id TEXT PRIMARY KEY NOT NULL CHECK(length(probe_id) BETWEEN 9 AND 48 AND substr(probe_id,1,8)=''fixture-''), observed_at INTEGER NOT NULL CHECK(typeof(observed_at)=''integer'' AND observed_at BETWEEN 1 AND 9007199254740991), state TEXT NOT NULL CHECK(state IN (''RESPONDING'',''UNAVAILABLE'')))')
) AND NOT EXISTS (
  SELECT 1 FROM sqlite_schema
  WHERE tbl_name = 'technical_probe' AND type = 'trigger'
) THEN 'SCHEMA_MATCH' ELSE 'REVIEW_REQUIRED' END AS schema_state;
