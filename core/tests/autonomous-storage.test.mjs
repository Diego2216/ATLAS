import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openAutonomousStorage} from '../autonomous-storage.mjs';
function fixture(fn){const dir=mkdtempSync(join(tmpdir(),'atlas-autonomous-'));let now=1796871208000,s=openAutonomousStorage(dir,{clock:()=>now});
 const f={get s(){return s;},tick:()=>({market:'R_100',epoch:Math.floor(now/1000),digit:5,quote:'123.45'}),advance:n=>{now+=n;},reopen(){s.close();s=openAutonomousStorage(dir,{clock:()=>now});}};
 try{fn(f);}finally{s.close();rmSync(dir,{recursive:true,force:true});}}
const pending={id:'intent_fixture',account:'DOT1234',cost:35};
test('defaults paused and persists public ticks on reopen',()=>fixture(f=>{assert.equal(f.s.controls().paused,true);assert.equal(f.s.recordTick(f.tick()),true);f.reopen();assert.equal(f.s.history('R_100').length,1);assert.equal(f.s.recordTick(f.tick()),false);}));
test('tick conflicts are rejected without overwriting history',()=>fixture(f=>{const t=f.tick();f.s.recordTick(t);assert.throws(()=>f.s.recordTick({...t,digit:4,quote:'123.44'}));assert.equal(f.s.history('R_100')[0].digit,5);}));
test('invalid and stale public ticks rejected',()=>fixture(f=>{for(const t of [{...f.tick(),market:'other'},{...f.tick(),digit:4},{...f.tick(),epoch:f.tick().epoch-6},{...f.tick(),epoch:f.tick().epoch+3}])assert.throws(()=>f.s.recordTick(t));assert.equal(f.s.counts().ticks,0);}));
test('pending records survive reopen and duplicate is idempotent',()=>fixture(f=>{assert.equal(f.s.recordPending(pending),true);f.reopen();assert.equal(f.s.counts().pending,1);assert.equal(f.s.recordPending(pending),false);assert.throws(()=>f.s.recordPending({...pending,cost:40}));}));
test('REAL identity is rejected and unknown settlement fails',()=>fixture(f=>{assert.throws(()=>f.s.recordPending({...pending,account:'CR1234'}));assert.throws(()=>f.s.recordSettlement({id:pending.id,contractId:'123',profit:0}));}));
test('settlement is idempotent and cannot be overwritten',()=>fixture(f=>{f.s.recordPending(pending);const x={id:pending.id,contractId:'123',profit:-35};assert.equal(f.s.recordSettlement(x),true);f.reopen();assert.equal(f.s.recordSettlement(x),false);assert.throws(()=>f.s.recordSettlement({...x,profit:0}));assert.deepEqual(f.s.counts(),{ticks:0,pending:0,settled:1});}));
test('duplicate contract under same DEMO account fails transaction',()=>fixture(f=>{f.s.recordPending(pending);f.s.recordPending({...pending,id:'other'});f.s.recordSettlement({id:pending.id,contractId:'123',profit:0});assert.throws(()=>f.s.recordSettlement({id:'other',contractId:'123',profit:0}));assert.equal(f.s.counts().pending,1);}));
test('tick pruning preserves pending and settled records and emergency',()=>fixture(f=>{f.s.recordTick(f.tick());f.s.recordPending(pending);f.s.recordPending({...pending,id:'other'});f.s.recordSettlement({id:'other',contractId:'123',profit:0});f.s.emergency();f.advance(8*86400000);assert.equal(f.s.pruneTicks(7),1);f.reopen();assert.deepEqual(f.s.counts(),{ticks:0,pending:1,settled:1});assert.equal(f.s.controls().emergency,true);assert.equal(f.s.controls().paused,true);}));
test('invalid settlement loss preserves pending',()=>fixture(f=>{f.s.recordPending(pending);assert.throws(()=>f.s.recordSettlement({id:pending.id,contractId:'123',profit:-36}));assert.equal(f.s.counts().pending,1);}));
