CREATE TABLE IF NOT EXISTS technical_probe (
  probe_id TEXT PRIMARY KEY NOT NULL CHECK(length(probe_id) BETWEEN 9 AND 48 AND substr(probe_id,1,8)='fixture-'),
  observed_at INTEGER NOT NULL CHECK(typeof(observed_at)='integer' AND observed_at BETWEEN 1 AND 9007199254740991),
  state TEXT NOT NULL CHECK(state IN ('RESPONDING','UNAVAILABLE'))
);
