import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {assessSafety,openRehearsalLock} from '../autonomous-guardian.mjs';
const good=()=>({now:100000,controls:{paused:false,emergency:false,revision:1},session:{schema:'atlas.autonomous.session.v1',execution:'disabled',state:'CONSENT_VALID',consentValid:true,consentExpiresAt:101000,sessionExpiresAt:102000},collector:{schema:'atlas.autonomous.collector.v1',execution:'disabled',state:'COLLECTING',running:true,feedReady:true,checkedAt:100000},counts:{pending:0}});
test('default blocks; no state authorizes execution',()=>{assert.equal(assessSafety().state,'BLOCKED');const x=assessSafety(good());assert.equal(x.state,'REVIEW_READY');assert.equal(x.canExecute,false);assert.equal(x.execution,'disabled')});
test('pause, emergency and unknown controls block',()=>{for(const controls of [{paused:true,emergency:false,revision:1},{paused:false,emergency:true,revision:1},null])assert.equal(assessSafety({...good(),controls}).state,'BLOCKED')});
test('consent expiry, stale feed and invalid clock block',()=>{const x=good();for(const patch of [{session:{...x.session,consentExpiresAt:x.now}},{collector:{...x.collector,checkedAt:x.now-5001}},{collector:{...x.collector,checkedAt:x.now+1}},{now:NaN}])assert.equal(assessSafety({...x,...patch}).state,'BLOCKED')});
test('pending or missing journal counts block',()=>{for(const counts of [{pending:1},{pending:-1},null,{}])assert.ok(assessSafety({...good(),counts}).reasons.includes('pending_or_unknown'))});
function fixture(fn){const dir=mkdtempSync(join(tmpdir(),'atlas-guardian-'));const handles=[];const open=()=>{const h=openRehearsalLock(dir);handles.push(h);return h};try{fn(open)}finally{for(const h of handles)h.close();rmSync(dir,{recursive:true,force:true})}}
test('two SQLite connections cannot acquire simultaneously',()=>fixture(open=>{const a=open(),b=open();assert.equal(a.acquire(),true);assert.equal(a.acquire(),false);assert.equal(b.acquire(),false);assert.equal(a.owns(),true);assert.equal(b.owns(),false);assert.equal(b.release(),false);assert.equal(a.snapshot().held,true)}));
test('owner release permits explicit subsequent acquisition',()=>fixture(open=>{const a=open(),b=open();a.acquire();assert.equal(a.release(),true);assert.equal(b.acquire(),true);assert.equal(a.release(),false);assert.equal(b.owns(),true)}));
test('unreleased lock survives close and reopen without automatic takeover',()=>fixture(open=>{const a=open();a.acquire();a.close();const b=open();assert.equal(b.snapshot().held,true);assert.equal(b.acquire(),false);assert.equal(b.release(),false)}));
test('snapshot hides ownership token and remains execution disabled',()=>fixture(open=>{const a=open();a.acquire();assert.deepEqual(a.snapshot(),{held:true,owned:true,scope:'local_rehearsal_only',execution:'disabled'});a.close();assert.throws(()=>a.acquire())}));
