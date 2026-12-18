/*
 * ATLAS independent control-plane model, exclusively for offline validation.
 * This module deliberately has no transport, trading adapter or broker credentials.
 */
const MODES = new Set(['DEMO', 'REAL']);
const ID = /^[A-Za-z0-9_-]{1,80}$/;
const MAX_EVENTS = 256;
const MAX_OPERATIONS = 10000;

export function createOperationControl({ mode, now = Date.now, leaseMs = 60000 } = {}) {
  if (!MODES.has(mode) || typeof now !== 'function' ||
      !Number.isSafeInteger(leaseMs) || leaseMs < 1000 || leaseMs > 86400000) {
    throw new Error('INVALID_CONTROL_CONFIGURATION');
  }
  let state = 'STOPPED', healthy = false, pending = null, run = null, expires = null;
  let revision = 0, lastTime = -1, events = [], seen = new Set(), halted = false;
  const usedRuns = new Set();
  function time() {
    const at = now();
    if (!Number.isSafeInteger(at) || at < 0 || at < lastTime) {
      state = 'EMERGENCY_LOCK'; healthy = false; halted = true;
      throw new Error('INVALID_CONTROL_CLOCK');
    }
    lastTime = at;
    return at;
  }
  function event(type, at = time()) {
    events.push(Object.freeze({ revision: ++revision, at, mode, type, state }));
    if (events.length > MAX_EVENTS) events.shift();
  }
  function checkLease(at) {
    if (state === 'RUNNING' && at >= expires) {
      state = 'PAUSED'; event('LEASE_EXPIRED', at);
    }
  }
  function assertMode(expectedMode) {
    if (expectedMode !== mode) throw new Error('MODE_MISMATCH');
  }
  function assertId(value) {
    if (typeof value !== 'string' || !ID.test(value)) throw new Error('INVALID_ID');
  }
  function snapshot() {
    checkLease(time());
    return Object.freeze({ mode, execution: 'OFFLINE_SIMULATION_ONLY', state, healthy,
      pending: pending !== null, runActive: run !== null, leaseExpiresAt: expires,
      revision, operationCount: seen.size, liveExecutionAllowed: false });
  }
  function setHealth(ready) {
    if (typeof ready !== 'boolean') throw new Error('INVALID_HEALTH');
    const at = time(); checkLease(at);
    if (healthy === ready) return snapshot();
    healthy = ready;
    if (!ready && state === 'RUNNING') state = 'PAUSED';
    event(ready ? 'HEALTH_RESTORED' : 'HEALTH_LOST', at);
    return snapshot();
  }
  function start({ expectedMode, runId } = {}) {
    assertMode(expectedMode); assertId(runId);
    const at = time();
    if (halted || state !== 'STOPPED' || !healthy || pending !== null)
      throw new Error('START_BLOCKED');
    if (usedRuns.has(runId) || usedRuns.size >= MAX_OPERATIONS) throw new Error('RUN_ID_REUSED_OR_LIMIT');
    const nextExpiry = at + leaseMs;
    if (!Number.isSafeInteger(nextExpiry)) throw new Error('INVALID_CONTROL_CLOCK');
    usedRuns.add(runId); run = runId; seen = new Set(); expires = nextExpiry;
    state = 'RUNNING'; event('START', at);
    return snapshot();
  }
  function pause() {
    const at = time(); checkLease(at);
    if (state !== 'RUNNING') return snapshot();
    state = 'PAUSED'; event('PAUSE', at); return snapshot();
  }
  function resume({ expectedMode, runId } = {}) {
    assertMode(expectedMode); assertId(runId);
    const at = time(); checkLease(at);
    if (halted || state !== 'PAUSED' || runId !== run || !healthy || pending !== null)
      throw new Error('RESUME_BLOCKED');
    const nextExpiry = at + leaseMs;
    if (!Number.isSafeInteger(nextExpiry)) throw new Error('INVALID_CONTROL_CLOCK');
    expires = nextExpiry; state = 'RUNNING'; event('RESUME', at);
    return snapshot();
  }
  function finishStop() {
    state = 'STOPPED'; run = null; expires = null;
  }
  function stop() {
    const at = time(); checkLease(at);
    if (halted || state === 'STOPPED' || state === 'DRAINING') return snapshot();
    if (pending !== null) state = 'DRAINING';
    else finishStop();
    event('STOP', at); return snapshot();
  }
  function emergency() {
    const at = time();
    if (!halted) {
      halted = true; state = 'EMERGENCY_LOCK'; expires = null; event('EMERGENCY', at);
    }
    return snapshot();
  }
  function resetEmergency({ expectedMode } = {}) {
    assertMode(expectedMode);
    const at = time();
    if (!halted || pending !== null || !healthy) throw new Error('RESET_BLOCKED');
    halted = false; finishStop(); event('EMERGENCY_RESET', at); return snapshot();
  }
  // Synthetic reservations only; never call a broker or construct a trading order.
  function reserveSynthetic({ expectedMode, runId, operationId } = {}) {
    assertMode(expectedMode); assertId(runId); assertId(operationId);
    const at = time(); checkLease(at);
    if (halted || state !== 'RUNNING' || !healthy || runId !== run || pending !== null)
      throw new Error('RESERVATION_BLOCKED');
    if (seen.has(operationId)) throw new Error('DUPLICATE_OPERATION');
    if (seen.size >= MAX_OPERATIONS) throw new Error('OPERATION_LIMIT');
    seen.add(operationId); pending = operationId; event('SYNTHETIC_RESERVED', at);
    return snapshot();
  }
  function reconcileSynthetic({ expectedMode, runId, operationId } = {}) {
    assertMode(expectedMode); assertId(runId); assertId(operationId);
    const at = time(); checkLease(at);
    if (runId !== run || pending !== operationId) throw new Error('RECONCILIATION_MISMATCH');
    pending = null;
    if (state === 'DRAINING') finishStop();
    event('SYNTHETIC_RECONCILED', at); return snapshot();
  }
  return Object.freeze({ snapshot, setHealth, start, pause, resume, stop, emergency,
    resetEmergency, reserveSynthetic, reconcileSynthetic,
    audit: () => Object.freeze(events.slice()) });
}
