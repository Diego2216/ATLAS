# ATLAS Research Evidence v1 — offline preview

## Purpose

This isolated development adds chronological evidence summaries to the existing
ATLAS Paper archive format, extending backlog items 037, 039, 040 and 049
without marking them homologated. The module is original ATLAS code, reusing the
existing archive collector and descriptive statistics. It is not loaded by the
terminal and has no broker, account, order, authentication or network interface.

## Usage

With Node 22+ from the repository root, provide one JSON archived Paper session
(or an array of such sessions) and one fixed research context:

```sh
node scripts/research-evidence.mjs paper.json R_100 DIFFER 5
```

The values are a synthetic example of format, not a proposed market or trade.
The input stays local; stdout contains aggregate counts, intervals and
chronological endpoints only, not session identifiers, raw rows or credentials.

## Method

- Only the existing `atlas.operational.research.v1` format is accepted.
- The selected market, contract and barrier remain fixed. Manual rows are excluded.
- Duplicate, invalid, conflicting, missing start or discontinuous evidence blocks
  the report for review; malformed or oversized archives are rejected.
- A minimum of 200 clean selected samples is required. The ordered evidence is
  divided into early 50%, middle 25% and late 25%; each has >=50 samples.
- The report provides sample and outcome counts, descriptive outcome rate, and
  Wilson 95% intervals under an independence assumption. The uniform-digit
  reference is theoretical, not a financial break-even rate.

The retrospective cohorts are **not** proof of a truly blinded holdout or
prospective hypothesis. There is no candidate optimization, market ranking,
strategy recommendation, payout estimate, or automated operation. Future work:
pre-register fixed chronological boundaries, evaluate prospective cohorts,
test serial dependence, and expose aggregate research summaries in the existing
Intelligence panel only after review.

## Local validation (2026-12-18)

- Main suite: 103 passed, including 17 new evidence/CLI tests and 86 existing tests.
- Core tests: 4 passed.
- The previous checkout independently failed the login initialization order test:
  it looked for the obsolete validator060 script while core/terminal.html
  already referenced validator062. Updated the test selector only; no UI changes.
- Node v24.24.0; test data generated locally. No broker/network activity or
  financial execution. No CI workflow intentionally triggered.
- No full frontend build, browser regression, live data validation, or deploy.
