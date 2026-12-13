-- Local candidate only. Do not apply to hosted D1.
CREATE TABLE IF NOT EXISTS technical_slot_claims (
  slot INTEGER PRIMARY KEY NOT NULL CHECK(typeof(slot)='integer' AND slot BETWEEN 900000 AND 9007199254740991 AND slot % 900000 = 0)
);
