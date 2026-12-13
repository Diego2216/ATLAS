import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import worker from './cloudflare/worker.mjs';
const ddl="CREATE TABLE technical_probe (probe_id TEXT PRIMARY KEY NOT NULL CHECK(length(probe_id) BETWEEN 9 AND 48 AND substr(probe_id,1,8)='fixture-'), observed_at INTEGER NOT NULL CHECK(typeof(observed_at)='integer' AND observed_at BETWEEN 1 AND 9007199254740991), state TEXT NOT NULL CHECK(state IN ('RESPONDING','UNAVAILABLE')))";
const verifier=readFileSync(new URL('./cloudflare/d1-verify.sql',import.meta.url),'utf8');
function fixture(t){const db=new DatabaseSync(':memory:');t.after(()=>db.close());db.exec(ddl);db.exec("INSERT INTO technical_probe VALUES ('fixture-001',1797092160000,'RESPONDING')");return db}
function binding(db,counter){return {DB:{prepare(sql){assert.match(sql,/^SELECT /);const q=db.prepare(sql);return {bind(id){assert.equal(id,'fixture-001');return {async first(){counter.reads++;const row=q.get(id);return row?{...row}:null}}}}}}}}
const invoke=(env,path='/storagez',method='GET')=>worker.fetch(new Request('https://probe.example.invalid'+path,{method}),env);
test('83 exact operator DDL verified; unexpected trigger rejected',t=>{const db=fixture(t);assert.equal(db.prepare(verifier).get().schema_state,'SCHEMA_MATCH');db.exec('CREATE TRIGGER unexpected AFTER INSERT ON technical_probe BEGIN SELECT 1; END;');assert.equal(db.prepare(verifier).get().schema_state,'REVIEW_REQUIRED')});
test('84 real SQLite query through local D1-shaped adapter; no writes',async t=>{const db=fixture(t),counter={reads:0};const r=await invoke(binding(db,counter));assert.equal(r.status,200);assert.equal((await r.json()).storageState,'VERIFIED');assert.equal(counter.reads,1);assert.equal(db.prepare('SELECT COUNT(*) n FROM technical_probe').get().n,1)});
test('84 persisted fixture read after database close and reopen',async t=>{const dir=mkdtempSync(join(tmpdir(),'atlas88-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));const path=join(dir,'test.sqlite');let db=new DatabaseSync(path);try{db.exec(ddl);db.exec("INSERT INTO technical_probe VALUES ('fixture-001',1797092160000,'RESPONDING')")}finally{db.close()}db=new DatabaseSync(path);try{assert.equal((await (await invoke(binding(db,{reads:0}))).json()).storageState,'VERIFIED')}finally{db.close()}});
test('85 missing and changed fixture fail closed',async t=>{const db=fixture(t);db.exec("UPDATE technical_probe SET state='UNAVAILABLE'");assert.equal((await invoke(binding(db,{reads:0}))).status,503);db.exec('DELETE FROM technical_probe');assert.equal((await (await invoke(binding(db,{reads:0}))).json()).storageState,'FIXTURE_MISMATCH')});
test('85 rejects mutation and queries without touching database',async t=>{const db=fixture(t),counter={reads:0},env=binding(db,counter);for(const method of ['POST','DELETE','PUT','PATCH','OPTIONS'])assert.equal((await invoke(env,'/storagez',method)).status,405);assert.equal((await invoke(env,'/storagez?x=1')).status,400);assert.equal(counter.reads,0)});
test('85 unrelated routes and health cannot read D1; HEAD read has no body',async t=>{const db=fixture(t),counter={reads:0},env=binding(db,counter);assert.equal((await invoke(env,'/')).status,404);assert.equal((await invoke(env,'/healthz')).status,200);assert.equal(counter.reads,0);const r=await invoke(env,'/storagez','HEAD');assert.equal(r.status,200);assert.equal(await r.text(),'');assert.equal(counter.reads,1)});
