# ATLAS Risk Profile v1 — offline development

Operator-configurable DEMO and REAL drafts, from the dual-account control checkpoint.
No monetary amount is chosen on behalf of the operator.

- Limits begin unset (null), not a numeric zero or invented maximum. Drafting
  is allowed; a REAL configuration preview requires explicit positive capital,
  session gross-loss and daily gross-loss limits. Weekly and monthly loss
  ceilings and daily operation count are optional in this draft model.
- Default stake mode is BROKER_MINIMUM. Manual amount is an explicit alternative.
- Stake and currency amounts use integer minor units. The account-specific
  broker adapter must later establish a valid current contract range. The
  model checks the supplied normalized range for mode, currency, contract
  context, completeness, and freshness (local preview policy: 15 seconds).
  It does not claim this range was verified by Deriv or invent a fallback stake.
- New revisions are immutable and cannot silently switch account mode/currency.
  Manual values outside the range or configured ceilings block the preview.
- A complete preview is still OFFLINE_CONFIGURATION_ONLY, never LIVE permission.
  No broker connection, order, financial exposure, or actual limit enforcement.

Next integration: secure operator settings UI, durable revisions, authenticated
updates, and an atomic reconciled exposure ledger. After an operator changes a
profile, any future execution layer must apply validated revisions to new work
only, reconcile outstanding contracts, and pause if new limits are already
exceeded. Production is unchanged.

The official Deriv API documents contract discovery and price proposal requests.
The actual minimum and maximum for the selected account, symbol and contract
must be confirmed from available valid broker data at runtime; no universal
minimum is assumed.

Validation 2026-12-18: 139 combined main and Core tests passed, including 13 new
offline configuration tests. The test monetary values are synthetic fixtures,
not defaults or recommendations. No deployment, API call, actual trade, browser
regression or GitHub Actions execution was performed.
