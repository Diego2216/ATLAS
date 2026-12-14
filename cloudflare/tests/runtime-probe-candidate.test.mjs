import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {handleTechnicalSchedule as run} from '../runtime-probe-candidate.mjs';
const ddl=readFileSync(new URL('../migrations/0004_technical_runtime_checks.sql',import.meta.url),'utf8');
const slot=86400000,event={cron:'*/15 * * * *',scheduledTime:slot};
function init(db){db.exec(ddl);db.exec("CREATE TABLE technical_probe(probe_id TEXT PRIMARY KEY,observed_at INTEGER,state TEXT); INSERT INTO technical_probe VALUES('fixture-001',1797092160000,'RESPONDING')")}
function binding(db,counts={reads:0}){return {DB:{prepare(sql){const q=db.prepare(sql);return {bind(...args){return {async run(){return {success:true,meta:{changes:Number(q.run(...args).changes)}}},async first(){counts.reads++;return q.get(...args)??null}}}}}}}}
function fixture(t){const db=new DatabaseSync(':memory:');t.after(()=>db.close());init(db);return db}
test('valid technical event writes confirmed result without browser',async t=>{const db=fixture(t);const r=await run(event,binding(db),slot);assert.equal(r.state,'VERIFIED');assert.equal(r.cloudValidated,false);assert.equal(r.execution,'disabled');assert.equal(db.prepare('SELECT state FROM technical_runtime_checks').get().state,'VERIFIED')});
test('wrong cron and late event blocked before database',async()=>{const env={DB:{prepare(){assert.fail('unexpected access')}}};await assert.rejects(run({...event,cron:'* * * * *'},env,slot));await assert.rejects(run(event,env,slot+300001));await assert.rejects(run(event,env,slot-1))});
test('missing binding does not claim success',async()=>assert.equal((await run(event,{},slot)).state,'BINDING_UNAVAILABLE'));
test('duplicate concurrent delivery reads fixture once',async t=>{const db=fixture(t),counts={reads:0},env=binding(db,counts);const r=await Promise.all([run(event,env,slot),run(event,env,slot)]);assert.deepEqual(r.map(x=>x.state).sort(),['ALREADY_RESERVED','VERIFIED']);assert.equal(counts.reads,1)});
test('missing fixture is a mismatch',async t=>{const db=fixture(t);db.exec('DELETE FROM technical_probe');assert.equal((await run(event,binding(db),slot)).state,'FIXTURE_MISMATCH')});
test('failed fixture query is recorded as unavailable',async t=>{const db=fixture(t);db.exec('DROP TABLE technical_probe');assert.equal((await run(event,binding(db),slot)).state,'UNAVAILABLE')});
test('interrupted claim cannot be overwritten automatically',async t=>{const db=fixture(t);db.prepare('INSERT INTO technical_runtime_checks VALUES(?,?)').run(slot,'INCOMPLETE');assert.equal((await run(event,binding(db),slot)).state,'ALREADY_RESERVED');assert.equal(db.prepare('SELECT state FROM technical_runtime_checks').get().state,'INCOMPLETE')});
test('missing migration fails closed',async t=>{const db=fixture(t);db.exec('DROP TABLE technical_runtime_checks');assert.equal((await run(event,binding(db),slot)).state,'REVIEW_REQUIRED')});
test('persisted result survives process-style database reopen',async t=>{const dir=mkdtempSync(join(tmpdir(),'atlas-runtime-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));const path=join(dir,'checks.sqlite');let db=new DatabaseSync(path);try{init(db);await run(event,binding(db),slot)}finally{db.close()}db=new DatabaseSync(path);try{assert.equal((await run(event,binding(db),slot)).state,'ALREADY_RESERVED');assert.equal(db.prepare('SELECT state FROM technical_runtime_checks').get().state,'VERIFIED')}finally{db.close()}});
test('96 slots produce exactly 96 rows with duplicate deliveries',async t=>{const db=fixture(t),counts={reads:0},env=binding(db,counts);for(let i=0;i<96;i++){const at=slot+i*900000,e={...event,scheduledTime:at};await run(e,env,at);await run(e,env,at)}assert.equal(counts.reads,96);assert.equal(db.prepare('SELECT count(*) n FROM technical_runtime_checks').get().n,96)});
