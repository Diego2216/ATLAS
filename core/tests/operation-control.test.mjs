import test from 'node:test';
import assert from 'node:assert/strict';
import { createOperationControl } from '../operation-control.mjs';
function fixture(mode = 'DEMO') {
  let clock = 1000;
  const ctrl = createOperationControl({ mode, now: () => clock, leaseMs: 1000 });
  const run = { expectedMode: mode, runId: 'synthetic-run' };
  const operation = { ...run, operationId: 'synthetic-operation' };
  return { ctrl, run, operation, time: value => { clock = value; } };
}
for (const mode of ['DEMO','REAL']) {
  test(mode + ' starts stopped and offline-only', () => {
    const { ctrl, run } = fixture(mode);
    assert.equal(ctrl.snapshot().state, 'STOPPED');
    assert.equal(ctrl.snapshot().liveExecutionAllowed, false);
    assert.throws(() => ctrl.start(run), /START_BLOCKED/);
    ctrl.setHealth(true);
    assert.equal(ctrl.start(run).state, 'RUNNING');
    assert.equal(ctrl.snapshot().execution, 'OFFLINE_SIMULATION_ONLY');
    assert.equal(ctrl.snapshot().liveExecutionAllowed, false);
  });
  test(mode + ' pauses, resumes and stops under explicit commands', () => {
    const { ctrl, run, operation } = fixture(mode);
    ctrl.setHealth(true); ctrl.start(run);
    ctrl.pause();
    assert.throws(() => ctrl.reserveSynthetic(operation), /RESERVATION_BLOCKED/);
    ctrl.resume(run);
    assert.equal(ctrl.stop().state,'STOPPED');
    assert.throws(() => ctrl.reserveSynthetic(operation), /RESERVATION_BLOCKED/);
  });
  test(mode + ' stop drains outstanding synthetic operation before new run', () => {
    const { ctrl, run, operation } = fixture(mode);
    ctrl.setHealth(true); ctrl.start(run); ctrl.reserveSynthetic(operation);
    assert.equal(ctrl.stop().state,'DRAINING');
    assert.throws(()=>ctrl.start(run),/START_BLOCKED/);
    assert.throws(()=>ctrl.reconcileSynthetic({...operation,operationId:'other'}),/MISMATCH/);
    assert.equal(ctrl.reconcileSynthetic(operation).state,'STOPPED');
  });
  test(mode + ' emergency remains latched through reconciliation', () => {
    const { ctrl, run, operation } = fixture(mode);
    ctrl.setHealth(true); ctrl.start(run); ctrl.reserveSynthetic(operation);
    assert.equal(ctrl.emergency().state,'EMERGENCY_LOCK');
    assert.throws(()=>ctrl.resetEmergency(run),/RESET_BLOCKED/);
    assert.equal(ctrl.reconcileSynthetic(operation).state,'EMERGENCY_LOCK');
    assert.throws(()=>ctrl.start(run),/START_BLOCKED/);
    assert.equal(ctrl.resetEmergency(run).state,'STOPPED');
  });
}
test('mode mismatch never changes another control', () => {
  const demo = fixture('DEMO'), real = fixture('REAL');
  demo.ctrl.setHealth(true); demo.ctrl.start(demo.run);
  assert.throws(()=>demo.ctrl.reserveSynthetic(real.operation),/MODE_MISMATCH/);
  assert.equal(real.ctrl.snapshot().state,'STOPPED');
  assert.equal(demo.ctrl.snapshot().pending,false);
});
test('duplicate synthetic reservation rejected after reconciliation', () => {
  const { ctrl, run, operation } = fixture();
  ctrl.setHealth(true); ctrl.start(run);
  ctrl.reserveSynthetic(operation); ctrl.reconcileSynthetic(operation);
  assert.throws(()=>ctrl.reserveSynthetic(operation),/DUPLICATE_OPERATION/);
});
test('second concurrent reservation rejected', () => {
  const { ctrl, run, operation } = fixture();
  ctrl.setHealth(true); ctrl.start(run); ctrl.reserveSynthetic(operation);
  assert.throws(()=>ctrl.reserveSynthetic({...operation,operationId:'second'}),/RESERVATION_BLOCKED/);
});
test('loss of health pauses; recovery does not auto-resume', () => {
  const { ctrl, run, operation } = fixture('REAL');
  ctrl.setHealth(true); ctrl.start(run); ctrl.setHealth(false);
  assert.equal(ctrl.snapshot().state,'PAUSED');
  assert.throws(()=>ctrl.resume(run),/RESUME_BLOCKED/);
  assert.equal(ctrl.setHealth(true).state,'PAUSED');
  assert.throws(()=>ctrl.reserveSynthetic(operation),/RESERVATION_BLOCKED/);
  assert.equal(ctrl.resume(run).state,'RUNNING');
});
test('lease expiry pauses without new reservation', () => {
  const { ctrl, run, operation, time } = fixture('REAL');
  ctrl.setHealth(true); ctrl.start(run); time(2000);
  assert.throws(()=>ctrl.reserveSynthetic(operation),/RESERVATION_BLOCKED/);
  assert.equal(ctrl.snapshot().state,'PAUSED');
  assert.equal(ctrl.resume(run).leaseExpiresAt,3000);
});
test('clock reversal triggers lock', () => {
  const { ctrl, run, time } = fixture();
  ctrl.setHealth(true); ctrl.start(run); time(999);
  assert.throws(()=>ctrl.snapshot(),/INVALID_CONTROL_CLOCK/);
  time(1000);
  assert.equal(ctrl.snapshot().state,'EMERGENCY_LOCK');
});
test('audit is bounded and excludes input identifiers', () => {
  const { ctrl, run, operation } = fixture();
  ctrl.setHealth(true); ctrl.start(run);
  ctrl.reserveSynthetic(operation); ctrl.reconcileSynthetic(operation);
  for(let i=0;i<150;i++){ctrl.pause();ctrl.resume(run);}
  const events=ctrl.audit();
  assert.equal(events.length,256);
  assert.doesNotMatch(JSON.stringify(events),/synthetic-run|synthetic-operation/);
  assert.throws(()=>events.push({}),TypeError);
});
test('invalid mode, invalid IDs and invalid health fail closed', () => {
  assert.throws(()=>createOperationControl({mode:'LIVE'}),/INVALID_CONTROL_CONFIGURATION/);
  const { ctrl, run }=fixture();ctrl.setHealth(true);
  assert.throws(()=>ctrl.start({...run,runId:'x y'}),/INVALID_ID/);
  assert.throws(()=>ctrl.setHealth('yes'),/INVALID_HEALTH/);
});
test('new instances do not auto-start or inherit authorization', () => {
  const a=fixture('REAL');a.ctrl.setHealth(true);a.ctrl.start(a.run);
  const b=fixture('REAL');
  assert.equal(b.ctrl.snapshot().state,'STOPPED');
  assert.equal(b.ctrl.snapshot().healthy,false);
  assert.equal(b.ctrl.snapshot().liveExecutionAllowed,false);
});
test('same run identifier cannot be restarted after stop', () => {
  const { ctrl, run } = fixture('REAL');
  ctrl.setHealth(true); ctrl.start(run); ctrl.stop();
  assert.throws(()=>ctrl.start(run),/RUN_ID_REUSED_OR_LIMIT/);
  assert.equal(ctrl.start({...run,runId:'other-run'}).state,'RUNNING');
});
test('overflowing lease cannot arm a control', () => {
  const ctrl=createOperationControl({mode:'REAL',now:()=>Number.MAX_SAFE_INTEGER,leaseMs:1000});
  ctrl.setHealth(true);
  assert.throws(()=>ctrl.start({expectedMode:'REAL',runId:'run'}),/INVALID_CONTROL_CLOCK/);
  assert.equal(ctrl.snapshot().state,'STOPPED');
  assert.equal(ctrl.snapshot().runActive,false);
});
