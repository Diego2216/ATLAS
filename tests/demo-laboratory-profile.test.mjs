import test from 'node:test';
import assert from 'node:assert/strict';
import '../src/demo-ledger.js';
import '../src/beta-run056.js';
import '../src/beta-validator062.js';
const L=globalThis.AtlasDemoLedger,R=globalThis.AtlasDemoRunRules,V=globalThis.AtlasValidatorRules;
const c={market:'R_100',c:'OVER',b:0},now=Date.parse('2026-12-09T10:00:00Z');
test('protected remains default; laboratory expands virtual batch only',()=>{
 assert.equal(R.limits(false).maxCount,5);assert.equal(R.limits(false).minTicks,100);
 assert.equal(R.limits(true).maxCount,50);assert.equal(R.limits(true).minTicks,10);
 assert.equal(R.valid(c,.35,6),false);assert.equal(R.valid(c,.35,50,true),true);
 assert.equal(R.valid(c,.35,51,true),false);assert.equal(R.valid(c,1.01,1,true),false);
 assert.equal(R.valid({...c,b:9},.35,1,true),false);
});
test('laboratory preserves ledger validation while bypassing virtual financial ceilings',()=>{
 const rows=Array.from({length:20},(_,i)=>({id:i+1,at:now-1000,cost:35,profit:-35,run:'fixture'}));
 assert.notEqual(L.deny(rows,now,'fixture',35),null);
 assert.equal(L.deny(rows,now,'fixture',35,true),null);
 assert.throws(()=>L.deny([...rows,rows[0]],now,'fixture',35,true));
 assert.throws(()=>L.deny(rows,now,'fixture',0,true));
});
test('diagnostic supports 50 virtual settlements and records laboratory profile',()=>{
 const x=V.cleanSnapshot({}, {done:50,target:50,profit:-50,profile:'laboratory'});
 assert.equal(x.demo.done,50);assert.equal(x.demo.target,50);assert.equal(x.demo.profit,-50);assert.equal(x.demo.profile,'laboratory');
 assert.equal(V.cleanEvent('start',{count:50,profile:'laboratory'}).profile,'laboratory');
 assert.equal(V.cleanEvent('start',{count:51}).count,null);
});
