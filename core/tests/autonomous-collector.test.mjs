import test from 'node:test';
import assert from 'node:assert/strict';
import {createCollector} from '../autonomous-collector.mjs';
function fixture(){
 let t=100000,phase='connecting',ready=false,starts=0,stops=0,fn=null,fail=false;
 const session={start(){starts++;phase='connecting';},stop(){stops++;phase='idle';},snapshot(){if(fail)throw Error('fixture');return{connectionPhase:phase,feedReady:ready};}};
 const c=createCollector({clock:()=>t,session,schedule:f=>{fn=f;return 1;},cancel:()=>{fn=null;},retryMs:60000,intervalMs:1000});
 return{c,setPhase:(p,r=false)=>{phase=p;ready=r;},advance:n=>{t+=n;fn?.();},counts:()=>[starts,stops],timer:()=>fn,breakSession:()=>{fail=true;}};
}
test('starts stopped and never exposes financial execution',()=>{const {c}=fixture();assert.equal(c.snapshot().state,'STOPPED');assert.equal(c.snapshot().execution,'disabled');assert.equal(c.buy,undefined)});
test('one start creates one supervisor and one session',()=>{const f=fixture();assert.equal(f.c.start(),true);assert.equal(f.c.start(),false);assert.deepEqual(f.counts(),[1,0]);assert.equal(typeof f.timer(),'function')});
test('collecting requires confirmed readiness',()=>{const f=fixture();f.c.start();assert.equal(f.c.snapshot().state,'WAITING_FEED');f.setPhase('live',true);assert.equal(f.c.snapshot().state,'COLLECTING')});
test('transport retry is not interrupted by supervisor',()=>{const f=fixture();f.c.start();f.setPhase('retry');f.advance(120000);assert.deepEqual(f.counts(),[1,0]);assert.equal(f.c.snapshot().retryAt,null)});
test('exhausted transport restarts after cooldown',()=>{const f=fixture();f.c.start();f.setPhase('idle');f.advance(1000);assert.equal(f.c.snapshot().retryAt,161000);f.advance(59999);assert.deepEqual(f.counts(),[1,0]);f.advance(1);assert.deepEqual(f.counts(),[2,0]);assert.equal(f.c.snapshot().restarts,1)});
test('stop cancels timer and prevents delayed restart',()=>{const f=fixture();f.c.start();f.setPhase('idle');f.advance(1000);f.c.stop();f.advance(120000);assert.deepEqual(f.counts(),[1,1]);assert.equal(f.timer(),null);assert.equal(f.c.snapshot().feedReady,false)});
test('explicit restart works after normal stop',()=>{const f=fixture();f.c.start();f.c.stop();assert.equal(f.c.start(),true);assert.deepEqual(f.counts(),[2,1])});
test('fault halts and cannot auto-restart',()=>{const f=fixture();f.c.start();f.breakSession();f.advance(1000);assert.equal(f.c.snapshot().state,'FAULT');assert.equal(f.c.start(),false);assert.equal(f.timer(),null);assert.equal(f.c.snapshot().feedReady,false)});
test('clock rollback fails closed',()=>{const f=fixture();f.c.start();f.advance(-1);assert.equal(f.c.snapshot().state,'FAULT');assert.equal(f.c.start(),false)});
