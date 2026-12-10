import test from 'node:test';
import assert from 'node:assert/strict';
import {createDemoRehearsal} from '../autonomous-demo-rehearsal.mjs';
import {createDemoSessionPolicy} from '../autonomous-session.mjs';
function fixture(){
 let now=100000,controls={paused:true,emergency:false,revision:0},ready=true,checkedAt=null,broken=false;
 const policy=createDemoSessionPolicy({clock:()=>now});
 const engine=createDemoRehearsal({clock:()=>now,readSession:()=>policy.snapshot(),readControls:()=>{if(broken)throw Error('fixture');return controls;},
 readCollector:()=>({schema:'atlas.autonomous.collector.v1',execution:'disabled',state:ready?'COLLECTING':'WAITING_FEED',running:true,feedReady:ready,checkedAt:checkedAt??now})});
 const authorize=()=>{policy.bindVerifiedDemo({accountType:'demo',currency:'USD',accountId:'DOT1',sessionId:'fixture',expiresAt:now+10000});policy.grantConsent({explicitConsent:true,sessionId:'fixture',expiresAt:now+5000});};
 return {engine,policy,authorize,controls:x=>{controls={...controls,...x};},ready:x=>{ready=x;},stale:()=>{checkedAt=now-5001;},advance:n=>{now+=n;},breakReader:()=>{broken=true;}};
}
const request={explicitSimulation:true,count:2};
test('default is blocked and exposes no broker operation',()=>{const f=fixture();assert.equal(f.engine.snapshot().state,'BLOCKED');assert.equal(f.engine.start(request),false);assert.equal(f.engine.buy,undefined);});
test('requires consent and explicit fixture request',()=>{const f=fixture();f.controls({paused:false});assert.equal(f.engine.start(request),false);f.authorize();assert.equal(f.engine.start({count:2}),false);assert.equal(f.engine.start({...request,count:6}),false);assert.equal(f.engine.start(request),true);assert.equal(f.engine.start(request),false);});
test('synthetic outcomes only, bounded batch and detached snapshot',()=>{const f=fixture();f.authorize();f.controls({paused:false});f.engine.start(request);assert.equal(f.engine.sample('unknown'),false);assert.equal(f.engine.sample('win'),true);assert.equal(f.engine.sample('loss'),true);assert.equal(f.engine.sample('win'),false);const s=f.engine.snapshot();assert.equal(s.completed,2);assert.equal(s.officialContracts,0);assert.equal(s.rows[0].source,'synthetic_fixture');s.rows[0].outcome='loss';assert.equal(f.engine.snapshot().rows[0].outcome,'win');});
test('emergency interrupts without automatic restart',()=>{const f=fixture();f.authorize();f.controls({paused:false});f.engine.start(request);f.controls({emergency:true,revision:1});assert.equal(f.engine.sample('win'),false);assert.equal(f.engine.snapshot().state,'BLOCKED');f.controls({emergency:false,revision:2});assert.equal(f.engine.sample('win'),false);});
test('expiry and revocation interrupt the active fixture',()=>{for(const expire of [false,true]){const f=fixture();f.authorize();f.controls({paused:false});f.engine.start(request);if(expire)f.advance(5000);else f.policy.revoke();assert.equal(f.engine.sample('win'),false);assert.equal(f.engine.snapshot().completed,0);}});
test('feed loss or stale projection blocks further samples',()=>{for(const stale of [false,true]){const f=fixture();f.authorize();f.controls({paused:false});f.engine.start(request);if(stale)f.stale();else f.ready(false);assert.equal(f.engine.sample('win'),false);assert.equal(f.engine.snapshot().reason,'feed_not_ready');}});
test('changed revision invalidates current run',()=>{const f=fixture();f.authorize();f.controls({paused:false});f.engine.start(request);f.controls({revision:1});assert.equal(f.engine.sample('even'),false);assert.equal(f.engine.snapshot().reason,'context_changed');});
test('manual stop requires new explicit start',()=>{const f=fixture();f.authorize();f.controls({paused:false});f.engine.start(request);f.engine.stop();assert.equal(f.engine.sample('win'),false);assert.equal(f.engine.start(request),true);});
test('dependency fault and backward clock fail closed',()=>{for(const clock of [false,true]){const f=fixture();f.authorize();f.controls({paused:false});f.engine.start(request);if(clock)f.advance(-1);else f.breakReader();assert.equal(f.engine.sample('win'),false);assert.equal(f.engine.start(request),false);assert.equal(f.engine.snapshot().reason,clock?'clock_fault':'dependency_fault');}});
