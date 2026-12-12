import {test} from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker.mjs';
import {observeStorage,summarizeProbe} from '../probe-monitor.mjs';
const fixture={probeId:'fixture-001',observedAt:1797092160000,state:'RESPONDING'};
function binding(read){return {DB:{prepare(sql){assert.match(sql,/^SELECT /);return {bind(id){assert.equal(id,fixture.probeId);return {first:read}}}}}}}
const call=env=>worker.fetch(new Request('https://probe.example.invalid/storagez'),env);
test('round 49: fixed fixture diagnostic is correctly classified',async()=>{assert.equal(await observeStorage(await call(binding(async()=>fixture))),'VERIFIED')});
test('round 49: unrelated response is never healthy',async()=>{assert.equal(await observeStorage(new Response('{}',{status:200,headers:{'cache-control':'no-store'}})),'UNKNOWN')});
test('round 50: database rejection is unavailable without leaking details',async()=>{const r=await call(binding(async()=>{throw Error('private-detail')}));assert.equal(r.status,503);assert.doesNotMatch(await r.clone().text(),/private-detail/);assert.equal(await observeStorage(r),'UNAVAILABLE')});
test('round 50: repeated failures perform one read each and no retry',async()=>{let reads=0;const env=binding(async()=>{reads++;throw Error('offline')});for(let i=0;i<3;i++)assert.equal(await observeStorage(await call(env)),'UNAVAILABLE');assert.equal(reads,3)});
test('round 51: absent record is not equivalent to verified storage',async()=>{assert.equal(await observeStorage(await call(binding(async()=>null))),'FIXTURE_MISMATCH')});
test('round 51: HTTP status and diagnostic body must agree',async()=>{const r=await call(binding(async()=>fixture));assert.equal(await observeStorage(new Response(await r.text(),{status:503,headers:{'cache-control':'no-store'}})),'UNKNOWN')});
test('round 52: next independent request can recover after outage',async()=>{let reads=0;const env=binding(async()=>{if(++reads===1)throw Error('offline');return fixture});assert.equal(await observeStorage(await call(env)),'UNAVAILABLE');assert.equal(await observeStorage(await call(env)),'VERIFIED');assert.equal(reads,2)});
test('round 52: recovery does not claim continuous availability',()=>{const result=summarizeProbe([{at:1,state:'UNAVAILABLE'},{at:2,state:'VERIFIED'}],3);assert.equal(result.recoveries,1);assert.equal(result.failures,1);assert.equal(result.state,'VERIFIED');assert.equal(result.continuousAvailabilityVerified,false)});
test('round 53: missing or stale observations are unknown',()=>{assert.equal(summarizeProbe([],1).state,'UNKNOWN');assert.equal(summarizeProbe([{at:1,state:'VERIFIED'}],300002).state,'UNKNOWN')});
test('round 53: rejects replay, future samples and oversized windows',()=>{for(const samples of [[{at:2,state:'VERIFIED'},{at:2,state:'VERIFIED'}],[{at:4,state:'VERIFIED'}],Array.from({length:61},(_,i)=>({at:i+1,state:'VERIFIED'}))])assert.throws(()=>summarizeProbe(samples,3))});
test('round 53: unknown evidence cannot be counted as a recovery',()=>{assert.equal(summarizeProbe([{at:1,state:'UNKNOWN'},{at:2,state:'VERIFIED'}],3).recoveries,0)});
