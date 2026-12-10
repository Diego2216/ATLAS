import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openAutonomousStorage} from '../autonomous-storage.mjs';
import {reviewPending} from '../autonomous-reconciliation.mjs';
const p={id:'fixture',account:'DOT1',cost:35,createdAt:100000,contractId:null};
const r={account:'DOT1',contractId:'123',cost:35,state:'settled',profit:-35};
const review=(x,y=[r])=>reviewPending([x],y);
test('unconfirmed intention never matches by amount alone',()=>{const s=review(p);assert.equal(s.rows[0].state,'MANUAL_REVIEW');assert.equal(s.canResume,false);assert.equal(s.execution,'disabled')});
test('known exact account and contract required for review',()=>{assert.equal(review({...p,contractId:'123'}).rows[0].state,'SETTLEMENT_REVIEW');assert.equal(review({...p,account:'DOT2',contractId:'123'}).rows[0].state,'REFERENCE_MISSING')});
test('missing, conflicting and open reference remain blocked',()=>{const x={...p,contractId:'123'};for(const [refs,state] of [[[],'REFERENCE_MISSING'],[[{...r,cost:36}],'CONFLICT'],[[{...r,state:'open'}],'STILL_OPEN']]){const s=review(x,refs);assert.equal(s.rows[0].state,state);assert.equal(s.canResume,false)}});
test('invalid, duplicate or real records rejected',()=>{assert.throws(()=>review({...p,account:'CR1'}));assert.throws(()=>review(p,[r,r]));assert.throws(()=>review(p,[{...r,profit:-36}]));assert.throws(()=>reviewPending([p,p],[]))});
test('empty review does not prove completeness or allow resume',()=>{const s=reviewPending([],[]);assert.equal(s.pending,0);assert.equal(s.coverageVerified,false);assert.equal(s.canResume,false)});
function fixture(fn){const dir=mkdtempSync(join(tmpdir(),'atlas-reconcile-'));let s=openAutonomousStorage(dir,{clock:()=>100000});try{fn({get s(){return s},reopen(){s.close();s=openAutonomousStorage(dir,{clock:()=>100000})}})}finally{s.close();rmSync(dir,{recursive:true,force:true})}}
test('confirmation persists across reopen; conflicting binding rejected',()=>fixture(f=>{f.s.recordPending(p);assert.equal(f.s.recordConfirmation({...p,contractId:'123'}),true);f.reopen();assert.equal(f.s.pendingRecords()[0].contractId,'123');assert.equal(f.s.recordConfirmation({...p,contractId:'123'}),false);assert.throws(()=>f.s.recordConfirmation({...p,contractId:'124'}));assert.throws(()=>f.s.recordSettlement({id:p.id,contractId:'124',profit:0}));assert.equal(f.s.counts().pending,1)}));
test('confirmation must match account and cost; contract unique per account',()=>fixture(f=>{f.s.recordPending(p);f.s.recordPending({...p,id:'other'});assert.throws(()=>f.s.recordConfirmation({...p,account:'DOT2',contractId:'123'}));assert.throws(()=>f.s.recordConfirmation({...p,cost:36,contractId:'123'}));f.s.recordConfirmation({...p,contractId:'123'});assert.throws(()=>f.s.recordConfirmation({...p,id:'other',contractId:'123'}));assert.equal(f.s.counts().pending,2)}));
test('review of persistent journal never settles or clears controls',()=>fixture(f=>{f.s.recordPending(p);f.s.recordConfirmation({...p,contractId:'123'});f.s.emergency();const s=reviewPending(f.s.pendingRecords(),[r]);assert.equal(s.rows[0].state,'SETTLEMENT_REVIEW');assert.equal(f.s.counts().pending,1);assert.equal(f.s.controls().emergency,true);assert.equal(f.s.controls().paused,true)}));
