import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../worker-scheduled-candidate.mjs';
import original from '../worker.mjs';
const ddl=readFileSync(new URL('../migrations/0004_technical_runtime_checks.sql',import.meta.url),'utf8');
const slot=Math.floor(Date.now()/900000)*900000;
const event={cron:'*/15 * * * *',scheduledTime:slot};
function fixture(t){
 t.mock.method(Date,'now',()=>slot+1000);
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());
 db.exec(ddl);db.exec("CREATE TABLE technical_probe(probe_id TEXT PRIMARY KEY,observed_at INTEGER,state TEXT); INSERT INTO technical_probe VALUES('fixture-001',1797092160000,'RESPONDING')");
 const counts={reads:0,writes:0};
 const env={TECHNICAL_SCHEDULE_ENABLED:'true',DB:{prepare(sql){const q=db.prepare(sql);return {bind(...args){return {async run(){counts.writes++;return {success:true,meta:{changes:Number(q.run(...args).changes)}}},async first(){counts.reads++;const row=q.get(...args);return row?{...row}:null}}}}}}};
 return {db,env,counts};
}
test('scheduled candidate disabled by default and for unexpected flag values',async()=>{for(const flag of [undefined,false,true,'false','TRUE','1'])assert.equal((await worker.scheduled(event,{TECHNICAL_SCHEDULE_ENABLED:flag,DB:{prepare(){assert.fail('unexpected DB access')}}})).state,'DISABLED')});
test('candidate reuses original HTTP handler exactly',()=>assert.equal(worker.fetch,original.fetch));
test('enabled technical event stores one result using SQLite',async t=>{const {db,env,counts}=fixture(t);const r=await worker.scheduled(event,env);assert.equal(r.state,'VERIFIED');assert.equal(r.cloudValidated,false);assert.equal(r.execution,'disabled');assert.equal(db.prepare('SELECT state FROM technical_runtime_checks').get().state,'VERIFIED');assert.deepEqual(counts,{reads:1,writes:2})});
test('repeated delivery does not repeat fixture read or update',async t=>{const {env,counts}=fixture(t);await worker.scheduled(event,env);assert.equal((await worker.scheduled(event,env)).state,'ALREADY_RESERVED');assert.deepEqual(counts,{reads:1,writes:3})});
test('invalid scheduled event rejected before DB access',async t=>{fixture(t);await assert.rejects(worker.scheduled({...event,cron:'* * * * *'},{TECHNICAL_SCHEDULE_ENABLED:'true',DB:{prepare(){assert.fail('unexpected DB access')}}}),/Invalid schedule/)});
test('HTTP routes cannot trigger technical scheduler',async t=>{const {db,env,counts}=fixture(t);for(const path of ['/scheduled','/cron','/runtime'])assert.equal((await worker.fetch(new Request('https://probe.example.invalid'+path),env)).status,404);assert.equal((await worker.fetch(new Request('https://probe.example.invalid/storagez',{method:'POST'}),env)).status,405);assert.equal((await worker.fetch(new Request('https://probe.example.invalid/healthz'),env)).status,200);assert.deepEqual(counts,{reads:0,writes:0});assert.equal(db.prepare('SELECT count(*) n FROM technical_runtime_checks').get().n,0)});
test('missing runtime table leaves explicit review state',async t=>{const {db,env}=fixture(t);db.exec('DROP TABLE technical_runtime_checks');assert.equal((await worker.scheduled(event,env)).state,'REVIEW_REQUIRED')});
test('missing fixture is not healthy and does not change original records',async t=>{const {db,env}=fixture(t);db.exec('DELETE FROM technical_probe');assert.equal((await worker.scheduled(event,env)).state,'FIXTURE_MISMATCH');assert.equal(db.prepare('SELECT count(*) n FROM technical_probe').get().n,0)});
