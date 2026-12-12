import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
const migration=readFileSync(new URL('../migrations/0001_technical_probe.sql',import.meta.url),'utf8');
const check=readFileSync(new URL('../d1-verify.sql',import.meta.url),'utf8');
function fixture(t){const db=new DatabaseSync(':memory:');t.after(()=>db.close());return {db,state:()=>db.prepare(check).get().schema_state}}
test('missing schema requires review',t=>{const {state}=fixture(t);assert.equal(state(),'REVIEW_REQUIRED')});
test('exact migration matches',t=>{const {db,state}=fixture(t);db.exec(migration);assert.equal(state(),'SCHEMA_MATCH')});
test('repeated migration preserves schema',t=>{const {db,state}=fixture(t);db.exec(migration);db.exec(migration);assert.equal(state(),'SCHEMA_MATCH')});
test('verification preserves fixture rows',t=>{const {db,state}=fixture(t);db.exec(migration);db.exec("INSERT INTO technical_probe VALUES('fixture-test',123,'RESPONDING')");assert.equal(state(),'SCHEMA_MATCH');assert.equal(db.prepare('SELECT count(*) AS n FROM technical_probe').get().n,1)});
test('unexpected trigger requires review',t=>{const {db,state}=fixture(t);db.exec(migration);db.exec('CREATE TRIGGER extra AFTER INSERT ON technical_probe BEGIN SELECT 1; END;');assert.equal(state(),'REVIEW_REQUIRED')});
test('weakened constraints require review',t=>{const {db,state}=fixture(t);db.exec('CREATE TABLE technical_probe(probe_id TEXT PRIMARY KEY, observed_at INTEGER, state TEXT)');assert.equal(state(),'REVIEW_REQUIRED')});
const consoleSql="CREATE TABLE IF NOT EXISTS technical_probe (probe_id TEXT PRIMARY KEY NOT NULL CHECK(length(probe_id) BETWEEN 9 AND 48 AND substr(probe_id,1,8)='fixture-'), observed_at INTEGER NOT NULL CHECK(typeof(observed_at)='integer' AND observed_at BETWEEN 1 AND 9007199254740991), state TEXT NOT NULL CHECK(state IN ('RESPONDING','UNAVAILABLE')));";
test('approved one-line console creation matches',t=>{const {db,state}=fixture(t);db.exec(consoleSql);assert.equal(state(),'SCHEMA_MATCH')});
test('one-line schema with altered fixture prefix requires review',t=>{const {db,state}=fixture(t);db.exec(consoleSql.replace("'fixture-'","'public--'"));assert.equal(state(),'REVIEW_REQUIRED')});
test('one-line schema with extra trigger requires review',t=>{const {db,state}=fixture(t);db.exec(consoleSql);db.exec('CREATE TRIGGER extra AFTER INSERT ON technical_probe BEGIN SELECT 1; END;');assert.equal(state(),'REVIEW_REQUIRED')});
