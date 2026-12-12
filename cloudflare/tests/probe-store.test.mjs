import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createProbeStore} from '../probe-store.mjs';
const migration=readFileSync(new URL('../migrations/0001_technical_probe.sql',import.meta.url),'utf8');
const row={probeId:'fixture-one',observedAt:123,state:'RESPONDING'};
// Explicit SQLite-backed D1 API test double, not Cloudflare's runtime.
function binding(db){return {prepare(sql){const statement=db.prepare(sql);return {bind(...args){return {async first(){const x=statement.get(...args);return x?{...x}:null},async run(){const x=statement.run(...args);return {success:true,meta:{changes:Number(x.changes)}}}}}}}}}
function fixture(t){const db=new DatabaseSync(':memory:');t.after(()=>db.close());db.exec(migration);return {db,store:createProbeStore(binding(db))}}
test('migration is repeatable and missing row is distinct from failure',async t=>{const {db,store}=fixture(t);db.exec(migration);assert.equal(await store.read(row.probeId),null)});
test('record and read a technical fixture',async t=>{const {store}=fixture(t);assert.deepEqual(await store.record(row),{created:true,record:row});assert.deepEqual(await store.read(row.probeId),row)});
test('identical retry is idempotent',async t=>{const {db,store}=fixture(t);await store.record(row);assert.deepEqual(await store.record(row),{created:false,record:row});assert.equal(db.prepare('SELECT count(*) AS n FROM technical_probe').get().n,1)});
test('conflicting reuse preserves original record',async t=>{const {store}=fixture(t);await store.record(row);await assert.rejects(store.record({...row,state:'UNAVAILABLE'}),/conflict/);assert.deepEqual(await store.read(row.probeId),row)});
test('invalid or additional fields rejected before database access',async()=>{const store=createProbeStore({prepare(){throw Error('unexpected database access')}});for(const x of [null,{...row,probeId:'production'},{...row,probeId:"fixture-x'"},{...row,observedAt:0},{...row,observedAt:1.5},{...row,state:'READY'},{...row,extra:'secret'}])await assert.rejects(store.record(x),/Invalid technical fixture/);await assert.rejects(store.read('bad'),/Invalid fixture identifier/)});
test('SQL constraints reject invalid state and time',t=>{const {db}=fixture(t);const insert=db.prepare('INSERT INTO technical_probe VALUES(?,?,?)');assert.throws(()=>insert.run('fixture-x',0,'RESPONDING'));assert.throws(()=>insert.run('fixture-y',123,'READY'));assert.throws(()=>insert.run('production',123,'RESPONDING'))});
test('write response must explicitly confirm success and changes',async()=>{for(const result of [null,{success:false},{success:true,meta:{changes:2}}]){const store=createProbeStore({prepare(){return {bind(){return {run:async()=>result}}}}});await assert.rejects(store.record(row),/Write not confirmed/)}});
test('read errors are not converted to missing data',async()=>{const store=createProbeStore({prepare(){return {bind(){return {first:async()=>{throw Error('fixture unavailable')}}}}}});await assert.rejects(store.read(row.probeId),/fixture unavailable/)});
test('read rejects mismatched identity and corrupt result',async()=>{for(const value of [{...row,probeId:'fixture-other'},{...row,state:'READY'}]){const store=createProbeStore({prepare(){return {bind(){return {first:async()=>value}}}}});await assert.rejects(store.read(row.probeId))}});
test('disk-backed fixture survives database close and reopen',async t=>{const dir=mkdtempSync(join(tmpdir(),'atlas-probe-db-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));const path=join(dir,'probe.sqlite');let db=new DatabaseSync(path);try{db.exec(migration);await createProbeStore(binding(db)).record(row)}finally{db.close()}db=new DatabaseSync(path);try{assert.deepEqual(await createProbeStore(binding(db)).read(row.probeId),row)}finally{db.close()}});
