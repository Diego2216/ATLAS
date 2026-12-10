import test from 'node:test';
import assert from 'node:assert/strict';
import {createCollector} from '../autonomous-collector.mjs';
function fixture(){
 let t=100000,phase='connecting',ready=false,generation=1,starts=0,stops=0,fn=null,reject=false,fault=null;
 const session={start(){if(reject)return false;starts++;phase='connecting';ready=false;generation++;return true;},stop(){stops++;phase='idle';ready=false;},snapshot(){return{connectionPhase:phase,feedReady:ready,generation,fault};}};
 const c=createCollector({clock:()=>t,session,schedule:f=>{fn=f;return 1;},cancel:()=>{fn=null;},retryMs:1000,maxRetryMs:4000,stableMs:3000,intervalMs:1000});
 const advance=n=>{t+=n;fn?.();};
 const idle=()=>{phase='idle';ready=false;advance(1);return c.snapshot().retryAt-t;};
 return{c,advance,idle,live:()=>{phase='live';ready=true;},retry:()=>{phase='retry';ready=false;},newGeneration:()=>{generation++;},reject:()=>{reject=true;},fault:()=>{fault='fixture';},counts:()=>[starts,stops],callback:()=>fn};
}
test('supervisor delays grow progressively and cap at configured maximum',()=>{const f=fixture();f.c.start();for(const delay of [1000,2000,4000,4000]){assert.equal(f.idle(),delay);f.advance(delay-1);const before=f.counts()[0];f.advance(1);assert.equal(f.counts()[0],before+1)}assert.equal(f.c.snapshot().restarts,4)});
test('native transport retry is left alone',()=>{const f=fixture();f.c.start();f.retry();f.advance(900000);assert.deepEqual(f.counts(),[1,0]);assert.equal(f.c.snapshot().retryAt,null)});
test('brief or sparsely observed readiness does not reset cycle backoff',()=>{const f=fixture();f.c.start();f.idle();f.advance(1000);f.live();f.advance(1000);f.advance(4000);assert.equal(f.c.snapshot().consecutiveRecoveryCycles,1);assert.equal(f.idle(),2000)});
test('continuous observed readiness in one generation resets cycle backoff',()=>{const f=fixture();f.c.start();f.idle();f.advance(1000);f.live();for(let i=0;i<4;i++)f.advance(1000);assert.equal(f.c.snapshot().consecutiveRecoveryCycles,0);assert.equal(f.idle(),1000)});
test('new generation restarts stability window',()=>{const f=fixture();f.c.start();f.idle();f.advance(1000);f.live();f.advance(1000);f.advance(1000);f.newGeneration();f.advance(1000);f.advance(1000);assert.equal(f.c.snapshot().consecutiveRecoveryCycles,1);assert.equal(f.idle(),2000)});
test('rejected restart latches fault and stops without further retries',()=>{const f=fixture();f.c.start();f.idle();f.reject();f.advance(1000);assert.equal(f.c.snapshot().fault,'restart_rejected');assert.equal(f.c.start(),false);assert.equal(f.callback(),null)});
test('latched storage or feed fault never becomes reconnect',()=>{const f=fixture();f.c.start();f.idle();f.fault();f.advance(1000);assert.equal(f.c.snapshot().fault,'feed_fault');assert.equal(f.c.snapshot().feedReady,false);assert.equal(f.c.start(),false)});
test('superseded callbacks cannot affect new run',()=>{const f=fixture();f.c.start();const stale=f.callback();f.c.stop();f.c.start();f.idle();const before=f.counts()[0];stale();assert.equal(f.counts()[0],before);assert.equal(f.c.snapshot().execution,'disabled')});
