import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createScheduledLedger} from '../scheduled-ledger-candidate.mjs';
const ddl=readFileSync(new URL('../migrations/0002_technical_observations.sql',import.meta.url),'utf8');
const report={schema:'atlas.cloud.scheduled-fixture.v1',scope:'technical-probe',slot:86400000,state:'VERIFIED',execution:'disabled',operationalReady:false,cloudValidated:false};
function binding(db){return {prepare(sql){const q=db.prepare(sql);return {bind(...args){return {async run(){return {success:true,meta:{changes:Number(q.run(...args).changes)}}},async first(){const row=q.get(...args);return row?{...row}:null}}}}}}}
function fixture(t){const db=new DatabaseSync(':memory:');t.after(()=>db.close());db.exec(ddl);return {db,ledger:createScheduledLedger(binding(db))}}
test('migration repeatable',t=>{const {db}=fixture(t);db.exec(ddl);assert.equal(db.prepare('SELECT count(*) n FROM technical_observations').get().n,0)});
test('valid report persisted with explicit synthetic source',async t=>{const {ledger}=fixture(t);const r=await ledger.record(report);assert.equal(r.outcome,'CREATED');assert.equal(r.cloudValidated,false);assert.equal(r.quotaEnforced,false)});
test('duplicate slot is idempotent',async t=>{const {db,ledger}=fixture(t);await ledger.record(report);assert.equal((await ledger.record(report)).outcome,'DUPLICATE');assert.equal(db.prepare('SELECT count(*) n FROM technical_observations').get().n,1)});
test('conflict retains first state',async t=>{const {ledger}=fixture(t);await ledger.record(report);const r=await ledger.record({...report,state:'UNAVAILABLE'});assert.equal(r.outcome,'CONFLICT');assert.equal(r.state,'VERIFIED')});
test('invalid observations rejected before binding access',async()=>{const l=createScheduledLedger({prepare(){assert.fail('unexpected access')}});for(const patch of [{slot:1},{slot:-900000},{slot:0},{state:'READY'},{execution:'enabled'},{cloudValidated:true},{operationalReady:true},{extra:'private'}])await assert.rejects(l.record({...report,...patch}),/Invalid synthetic observation/)});
test('database constraints reject invalid slot or state',t=>{const {db}=fixture(t);const insert=db.prepare('INSERT INTO technical_observations VALUES(?,?)');assert.throws(()=>insert.run(1,'VERIFIED'));assert.throws(()=>insert.run(900000,'UNKNOWN'))});
test('unconfirmed write fails closed',async()=>{const l=createScheduledLedger({prepare(){return {bind(){return {run:async()=>({success:false})}}}}});await assert.rejects(l.record(report),/Unconfirmed write/)});
test('96 distinct slots plus repeats preserve 96 rows',async t=>{const {db,ledger}=fixture(t);for(let i=0;i<96;i++){const r={...report,slot:report.slot+i*900000};await ledger.record(r);await ledger.record(r)}assert.equal(db.prepare('SELECT count(*) n FROM technical_observations').get().n,96)});
test('file-backed record survives close and reopen',async t=>{const dir=mkdtempSync(join(tmpdir(),'atlas-ledger-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));const path=join(dir,'fixture.sqlite');let db=new DatabaseSync(path);try{db.exec(ddl);await createScheduledLedger(binding(db)).record(report)}finally{db.close()}db=new DatabaseSync(path);try{assert.equal((await createScheduledLedger(binding(db)).record(report)).outcome,'DUPLICATE')}finally{db.close()}});
