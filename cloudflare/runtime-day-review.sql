-- Read-only review of the previous complete UTC day. Not proof of uninterrupted uptime.
WITH bounds AS (
  SELECT unixepoch('now','start of day','-1 day') * 1000 AS start_ms,
         unixepoch('now','start of day') * 1000 AS end_ms
), counts AS (
  SELECT COUNT(*) AS observed,
         COUNT(DISTINCT CASE WHEN typeof(slot) = 'integer' AND slot % 900000 = 0 THEN slot END) AS unique_slots,
         COUNT(CASE WHEN state = 'VERIFIED' THEN 1 END) AS verified,
         COUNT(CASE WHEN state = 'FIXTURE_MISMATCH' THEN 1 END) AS mismatch,
         COUNT(CASE WHEN state = 'UNAVAILABLE' THEN 1 END) AS unavailable,
         COUNT(CASE WHEN state = 'INCOMPLETE' THEN 1 END) AS incomplete,
         COUNT(CASE WHEN state IS NULL OR state NOT IN ('VERIFIED','FIXTURE_MISMATCH','UNAVAILABLE','INCOMPLETE') OR typeof(slot) <> 'integer' OR slot % 900000 <> 0 THEN 1 END) AS invalid
  FROM technical_runtime_checks, bounds
  WHERE slot >= start_ms AND slot < end_ms
)
SELECT start_ms, end_ms, 96 AS expected, observed,
       unique_slots, MAX(0, 96 - unique_slots) AS missing,
       verified, mismatch, unavailable, incomplete, invalid,
       CASE WHEN observed = 96 AND unique_slots = 96 AND verified = 96 AND invalid = 0
            THEN 'ALL_SLOTS_VERIFIED' ELSE 'REVIEW_REQUIRED' END AS sample_state,
       0 AS continuous_availability_verified
FROM bounds, counts;
