import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
const ddl=readFileSync(new URL('../migrations/0004_technical_runtime_checks.sql',import.meta.url),'utf8');
const sql=readFileSync(new URL('../runtime-day-review.sql',import.meta.url),'utf8');
const SLOT=900000, DAY=86400000;
function fixture(t){
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());db.exec(ddl);
 const start=db.prepare("SELECT unixepoch('now','start of day','-1 day')*1000 AS n").get().n;
 return {db,start,add:(i,state)=>db.prepare('INSERT INTO technical_runtime_checks VALUES(?,?)').run(start+i*SLOT,state),review:()=>({...db.prepare(sql).get()})};
}
test('empty day reports 96 missing, not healthy',t=>{const {review}=fixture(t);const r=review();assert.equal(r.observed,0);assert.equal(r.missing,96);assert.equal(r.sample_state,'REVIEW_REQUIRED')});
test('96 verified slots report complete samples, never continuous uptime',t=>{const {add,review}=fixture(t);for(let i=0;i<96;i++)add(i,'VERIFIED');const r=review();assert.equal(r.expected,96);assert.equal(r.verified,96);assert.equal(r.missing,0);assert.equal(r.sample_state,'ALL_SLOTS_VERIFIED');assert.equal(r.continuous_availability_verified,0)});
test('all four states and missing observations remain distinct',t=>{const {add,review}=fixture(t);['VERIFIED','INCOMPLETE','UNAVAILABLE','FIXTURE_MISMATCH'].forEach((s,i)=>add(i,s));const r=review();assert.deepEqual([r.observed,r.missing,r.verified,r.incomplete,r.unavailable,r.mismatch,r.invalid],[4,92,1,1,1,1,0]);assert.equal(r.sample_state,'REVIEW_REQUIRED')});
test('UTC day boundaries exclude adjacent days',t=>{const {start,add,review}=fixture(t);for(const i of [-1,0,95,96])add(i,'VERIFIED');const r=review();assert.equal(r.start_ms,start);assert.equal(r.end_ms,start+DAY);assert.equal(r.observed,2)});
test('review does not modify any data',t=>{const {db,add,review}=fixture(t);add(0,'INCOMPLETE');const before=db.prepare('SELECT total_changes() AS n').get().n;assert.deepEqual(review(),review());assert.equal(db.prepare('SELECT total_changes() AS n').get().n,before);assert.equal(db.prepare('SELECT state FROM technical_runtime_checks').get().state,'INCOMPLETE')});
test('missing runtime migration fails rather than implying success',t=>{const {db,review}=fixture(t);db.exec('DROP TABLE technical_runtime_checks');assert.throws(review,/no such table/)});
test('malformed rows in weakened schema cannot pass review',t=>{const {db,start,review}=fixture(t);db.exec('DROP TABLE technical_runtime_checks; CREATE TABLE technical_runtime_checks(slot INTEGER,state TEXT)');const q=db.prepare('INSERT INTO technical_runtime_checks VALUES(?,?)');for(let i=0;i<95;i++)q.run(start+i*SLOT,'VERIFIED');q.run(start+1,'VERIFIED');const r=review();assert.equal(r.observed,96);assert.equal(r.verified,96);assert.equal(r.invalid,1);assert.equal(r.sample_state,'REVIEW_REQUIRED')});
test('duplicate aligned slots cannot conceal missing observations in weakened schema',t=>{const {db,start,review}=fixture(t);db.exec('DROP TABLE technical_runtime_checks; CREATE TABLE technical_runtime_checks(slot INTEGER,state TEXT)');const q=db.prepare('INSERT INTO technical_runtime_checks VALUES(?,?)');for(let i=0;i<96;i++)q.run(start,'VERIFIED');const r=review();assert.equal(r.observed,96);assert.equal(r.unique_slots,1);assert.equal(r.missing,95);assert.equal(r.sample_state,'REVIEW_REQUIRED')});
