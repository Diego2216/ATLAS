# ATLAS Dual Account Control — development preview

Development scope covers both DEMO and REAL account modes. This extends the
offline Research Evidence branch without changing the active version, its
existing DEMO pilot, or the production REAL read-only lock.

## Implemented
- Independent server-side in-memory control instances for DEMO and REAL models.
- Start, pause, explicit resume, orderly stop and latched emergency stop.
- Health-loss pause (recovery does not auto-resume) and expiring control lease.
- No mode switching inside an instance, no second outstanding reservation,
  duplicate operation and reused run rejection.
- Stop drains a pending synthetic reservation; emergency stays latched until
  reconciliation and explicit reset.
- Bounded audit events without account identifiers or secrets.

This is **OFFLINE_SIMULATION_ONLY**. Both models use synthetic reservation and
reconciliation; no broker adapter exists. The model exposes no buy/sell API,
credentials, network access, payment, deposits or withdrawals. Mode REAL is
a simulated control-plane model, not actual live authorization. The controller
is not wired to the terminal or server routes and does not persist state.

## Development stages
1. Exercise controls offline (this change).
2. Build trustworthy server-side account identification and isolated connection
   adapters using official Deriv APIs; consult existing accounts, do not create
   or move funds. Verify scopes, session identity and mode separation.
3. Add durable reconciliation, atomic limits, idempotency and authenticated
   controls. Determine how open contracts are reconciled after process restart.
4. Homologate using DEMO, without activating financial production.
5. Verify separate REAL read-only connection, then review implementation and
   deployment readiness. Any actual live activation is a separate decision
   requiring explicit operational parameters and authorization.

No trading strategy or profitability claim is made. No leverage, stake,
loss-limit values or trading parameters were selected. Production stays unchanged.
The current prototype cannot ensure 24/7 availability or persistent safety across
a restart; those are acceptance criteria for the future server integration.

## Local validation on 2026-12-18
- 126 combined main and Core tests passed (19 new control tests).
- Tests are local, use synthetic identifiers and an injected clock.
- No broker calls, order creation, access to accounts, deploy or paid resource.
- No browser or production end-to-end validation.
