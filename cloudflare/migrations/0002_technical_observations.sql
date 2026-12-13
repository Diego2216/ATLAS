-- Candidate only: do not apply to hosted D1 until approved.
CREATE TABLE IF NOT EXISTS technical_observations (
  slot INTEGER PRIMARY KEY NOT NULL CHECK(typeof(slot)='integer' AND slot BETWEEN 900000 AND 9007199254740991 AND slot % 900000 = 0),
  state TEXT NOT NULL CHECK(state IN ('VERIFIED','FIXTURE_MISMATCH','UNAVAILABLE'))
);
