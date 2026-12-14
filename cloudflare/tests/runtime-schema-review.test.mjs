import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
const migration=readFileSync(new URL('../migrations/0004_technical_runtime_checks.sql',import.meta.url),'utf8');
const review=readFileSync(new URL('../runtime-schema-review.sql',import.meta.url),'utf8');
function fixture(t){const db=new DatabaseSync(':memory:');t.after(()=>db.close());return {db,state:()=>db.prepare(review).get().schema_state}}
test('missing migration reported distinctly',t=>{const {state}=fixture(t);assert.equal(state(),'MIGRATION_REQUIRED')});
test('exact reviewed migration and repeat execution match',t=>{const {db,state}=fixture(t);db.exec(migration);db.exec(migration);assert.equal(state(),'SCHEMA_MATCH')});
test('weakened state constraint rejected',t=>{const {db,state}=fixture(t);db.exec(migration.replace("'UNAVAILABLE'","'UNAVAILABLE','OTHER'"));assert.equal(state(),'REVIEW_REQUIRED')});
test('weakened slot alignment rejected',t=>{const {db,state}=fixture(t);db.exec(migration.replace('slot % 900000 = 0','slot > 0'));assert.equal(state(),'REVIEW_REQUIRED')});
test('unexpected trigger rejected',t=>{const {db,state}=fixture(t);db.exec(migration);db.exec('CREATE TRIGGER unexpected AFTER INSERT ON technical_runtime_checks BEGIN SELECT 1; END;');assert.equal(state(),'REVIEW_REQUIRED')});
test('unexpected index rejected',t=>{const {db,state}=fixture(t);db.exec(migration);db.exec('CREATE INDEX unexpected ON technical_runtime_checks(state)');assert.equal(state(),'REVIEW_REQUIRED')});
test('conflicting view rejected',t=>{const {db,state}=fixture(t);db.exec('CREATE VIEW technical_runtime_checks AS SELECT 1 AS slot');assert.equal(state(),'REVIEW_REQUIRED')});
test('review preserves existing observations and change counter',t=>{const {db,state}=fixture(t);db.exec(migration);db.exec("INSERT INTO technical_runtime_checks VALUES(900000,'INCOMPLETE')");const n=db.prepare('SELECT total_changes() AS n').get().n;assert.equal(state(),'SCHEMA_MATCH');assert.equal(db.prepare('SELECT total_changes() AS n').get().n,n);assert.equal(db.prepare('SELECT state FROM technical_runtime_checks').get().state,'INCOMPLETE')});
const consoleMigration=migration.split('\n').filter(line=>!line.startsWith('--')).join(' ').replace(/ +/g,' ').trim();
test('exact single-line console formatting matches',t=>{const {db,state}=fixture(t);db.exec(consoleMigration);assert.equal(state(),'SCHEMA_MATCH')});
test('single-line console schema with weakened constraint still rejected',t=>{const {db,state}=fixture(t);db.exec(consoleMigration.replace('slot % 900000 = 0','slot % 1800000 = 0'));assert.equal(state(),'REVIEW_REQUIRED')});
