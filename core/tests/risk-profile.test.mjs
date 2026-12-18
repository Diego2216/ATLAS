import test from 'node:test';
import assert from 'node:assert/strict';
import { draftRiskProfile as draft, reviseRiskProfile as revise, validateRiskProfile as validate, previewRiskProfile as preview } from '../risk-profile.mjs';
const ctx={now:10000,expectedContext:'SYNTHETIC:FIXTURE'};
const range=(mode='REAL')=>({mode,currency:'USD',context:ctx.expectedContext,minimumMinor:7,maximumMinor:999,observedAt:9999});
const setLimits=p=>revise(p,{limits:{capitalMinor:123,sessionLossMinor:45,dayLossMinor:67}});
test('blank REAL draft is editable and all financial limits start unset',()=>{
  const p=draft('REAL');assert.equal(p.stakeMode,'BROKER_MINIMUM');
  assert.ok(Object.values(p.limits).every(x=>x===null));
  const x=preview(p,range(),ctx);
  assert.equal(x.configurationComplete,false);
  assert.equal(x.liveExecutionAllowed,false);
  assert.equal(x.reasons.length,3);
});
test('minimum is taken from the supplied range, never a hardcoded stake',()=>{
  const p=setLimits(draft('REAL'));
  assert.equal(preview(p,range(),ctx).proposedStakeMinor,7);
  assert.equal(preview(p,{...range(),minimumMinor:11},ctx).proposedStakeMinor,11);
});
test('real profile complete is still offline only',()=>{
  const x=preview(setLimits(draft('REAL')),range(),ctx);
  assert.equal(x.configurationComplete,true);
  assert.equal(x.liveExecutionAllowed,false);
});
test('demo allows unset draft without authorizing live execution',()=>{
  const x=preview(draft('DEMO'),range('DEMO'),ctx);
  assert.equal(x.configurationComplete,true);
  assert.equal(x.liveExecutionAllowed,false);
});
test('manual override changes revision and retains prior snapshot',()=>{
  const p=setLimits(draft('REAL'));
  const q=revise(p,{stakeMode:'MANUAL',manualStakeMinor:13});
  assert.equal(q.revision,p.revision+1);
  assert.equal(preview(q,range(),ctx).proposedStakeMinor,13);
  assert.equal(p.stakeMode,'BROKER_MINIMUM');
  assert.throws(()=>q.limits.capitalMinor=1,TypeError);
});
test('manual amount below broker minimum blocked, not automatically raised',()=>{
  const q=revise(setLimits(draft('REAL')),{stakeMode:'MANUAL',manualStakeMinor:1});
  assert.equal(preview(q,range(),ctx).configurationComplete,false);
  assert.ok(preview(q,range(),ctx).reasons.includes('STAKE_OUTSIDE_BROKER_RANGE'));
});
test('manual amount above broker maximum blocked',()=>{
  const q=revise(setLimits(draft('REAL')),{stakeMode:'MANUAL',manualStakeMinor:1000});
  assert.ok(preview(q,range(),ctx).reasons.includes('STAKE_OUTSIDE_BROKER_RANGE'));
});
test('minimum exceeding operator ceiling is blocked rather than increased',()=>{
  const q=revise(setLimits(draft('REAL')),{limits:{sessionLossMinor:6}});
  assert.ok(preview(q,range(),ctx).reasons.includes('STAKE_EXCEEDS_SESSIONLOSSMINOR'));
});
test('broker range must match account mode, currency and contract context',()=>{
  const q=setLimits(draft('REAL'));
  for(const bad of [range('DEMO'),{...range(),currency:'EUR'},{...range(),context:'OTHER'}]){
    assert.deepEqual(preview(q,bad,ctx).reasons,['BROKER_RANGE_UNAVAILABLE']);
  }
});
test('missing, stale, malformed or future broker ranges fail closed',()=>{
  const q=setLimits(draft('REAL'));
  for(const bad of [null,{...range(),observedAt:10001},{...range(),minimumMinor:0},{...range(),maximumMinor:1}]){
    assert.equal(preview(q,bad,ctx).proposedStakeMinor,null);
    assert.ok(preview(q,bad,ctx).reasons.includes('BROKER_RANGE_UNAVAILABLE'));
  }
  assert.ok(preview(q,{...range(),observedAt:0},{...ctx,now:16000}).reasons.includes('BROKER_RANGE_UNAVAILABLE'));
});
test('changes cannot silently switch account mode or currency',()=>{
  const p=draft('DEMO');assert.throws(()=>revise(p,{mode:'REAL'}),/INVALID_PROFILE_CHANGE/);
  assert.throws(()=>revise(p,{currency:'EUR'}),/INVALID_PROFILE_CHANGE/);
});
test('invalid, negative, fractional and unbounded numeric limit values rejected',()=>{
  const p=draft('REAL');
  for(const v of [0,-1,Infinity,NaN,'100',1.2]) assert.throws(()=>revise(p,{limits:{capitalMinor:v}}),/INVALID_LIMIT/);
  assert.throws(()=>revise(p,{limits:{unknown:1}}),/INVALID_RISK_PROFILE/);
  assert.throws(()=>validate({...p,limits:{}}),/INVALID_LIMIT/);
});
test('switch back to broker minimum is explicit',()=>{
  const p=revise(draft('DEMO'),{stakeMode:'MANUAL',manualStakeMinor:15});
  assert.throws(()=>revise(p,{stakeMode:'BROKER_MINIMUM'}),/INVALID_STAKE_CONFIGURATION/);
  const q=revise(p,{stakeMode:'BROKER_MINIMUM',manualStakeMinor:null});
  assert.equal(preview(q,range('DEMO'),ctx).proposedStakeMinor,7);
});
