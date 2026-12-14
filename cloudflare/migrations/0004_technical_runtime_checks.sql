-- Candidate only. Separate from synthetic observation tables; do not apply remotely yet.
CREATE TABLE IF NOT EXISTS technical_runtime_checks (
 slot INTEGER PRIMARY KEY NOT NULL CHECK(typeof(slot)='integer' AND slot BETWEEN 900000 AND 9007199254740991 AND slot % 900000 = 0),
 state TEXT NOT NULL CHECK(state IN ('INCOMPLETE','VERIFIED','FIXTURE_MISMATCH','UNAVAILABLE'))
);
