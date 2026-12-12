import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import worker from '../worker.mjs';
const call=(path,method='GET',headers={})=>worker.fetch(new Request('https://probe.example.invalid'+path,{method,headers}));
test('health reports only the isolated probe, never Core readiness',async()=>{
 const r=await call('/healthz');assert.equal(r.status,200);assert.deepEqual(await r.json(),{schema:'atlas.cloud.probe.v1',scope:'technical-probe',serviceState:'RESPONDING',coreIntegrated:false,storageIntegrated:false,collectorState:'NOT_IMPLEMENTED',execution:'disabled',operationalReady:false});
});
test('HEAD has no response body',async()=>{const r=await call('/healthz','HEAD');assert.equal(r.status,200);assert.equal(await r.text(),'')});
test('mutating and preflight methods refused on health',async()=>{for(const method of ['POST','PUT','PATCH','DELETE','OPTIONS']){const r=await call('/healthz',method);assert.equal(r.status,405);assert.equal(r.headers.get('allow'),'GET, HEAD')}});
test('private, legacy and unknown routes never become available',async()=>{for(const path of ['/','/mobile/','/mobile/status','/mobile/control','/auth/login','/admin/status','/v1/status','/terminal','/src/public-feed.js','/healthz/'])for(const method of ['GET','POST']){const r=await call(path,method);assert.equal(r.status,404);assert.deepEqual(await r.json(),{error:'not_found'})}});
test('query is refused without reflecting supplied values',async()=>{const r=await call('/healthz?probe=fixture-secret');assert.equal(r.status,400);assert.equal((await r.text()).includes('fixture-secret'),false)});
test('restrictive no-store headers on success and errors',async()=>{for(const r of [await call('/healthz'),await call('/healthz','POST'),await call('/unknown')]){assert.equal(r.headers.get('cache-control'),'no-store');assert.equal(r.headers.get('x-content-type-options'),'nosniff');assert.equal(r.headers.get('referrer-policy'),'no-referrer');assert.match(r.headers.get('content-security-policy'),/frame-ancestors 'none'/);assert.equal(r.headers.get('access-control-allow-origin'),null);assert.equal(r.headers.get('set-cookie'),null)}});
test('does not inspect bindings or schedule tasks',async()=>{const denied=new Proxy({},{get(){throw Error('unexpected binding or context access')}});const r=await worker.fetch(new Request('https://probe.example.invalid/healthz'),denied,denied);assert.equal(r.status,200);assert.deepEqual(Object.keys(worker),['fetch'])});
test('configuration allows only the approved D1 binding; no public routes, preview URLs or triggers',()=>{const config=JSON.parse(readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8'));assert.deepEqual(config,{name:'atlas-technical-probe',main:'worker.mjs',compatibility_date:'2025-04-01',workers_dev:false,preview_urls:false,d1_databases:[{binding:'DB',database_name:'atlas-technical-probe-db',database_id:'2364e9dd-06ca-4feb-8e5e-4a49d32cb19f'}]})});
test('request headers do not disclose tokens or cookies',async()=>{const r=await call('/healthz','GET',{Authorization:'Bearer fixture-secret',Cookie:'fixture=private'});const body=await r.text();assert.equal(r.status,200);assert.doesNotMatch(body,/fixture-secret|private/);assert.equal(r.headers.get('set-cookie'),null)});

// Fixed fixture only; the mock allows SELECT but never a write.
const storageCall=(path='/storagez',method='GET',env)=>worker.fetch(new Request('https://probe.example.invalid'+path,{method}),env);
const expectedFixture={probeId:'fixture-001',observedAt:1797092160000,state:'RESPONDING'};
function fixtureBinding(row){return {DB:{prepare(sql){assert.match(sql,/^SELECT /);return {bind(id){assert.equal(id,expectedFixture.probeId);return {first:async()=>row}}}}}}}
test('storage diagnostic reads only fixed fixture and returns no raw data',async()=>{
 const r=await storageCall('/storagez','GET',fixtureBinding(expectedFixture));assert.equal(r.status,200);assert.deepEqual(await r.json(),{schema:'atlas.cloud.storage.v1',scope:'technical-probe',storageState:'VERIFIED',coreIntegrated:false,execution:'disabled',operationalReady:false});
});
test('storage HEAD is bodyless and still checks the fixture',async()=>{const r=await storageCall('/storagez','HEAD',fixtureBinding(expectedFixture));assert.equal(r.status,200);assert.equal(await r.text(),'')});
test('storage rejects nonread methods and query before binding access',async()=>{const denied=new Proxy({},{get(){throw Error('unexpected binding access')}});for(const method of ['POST','PUT','PATCH','DELETE','OPTIONS'])assert.equal((await storageCall('/storagez',method,denied)).status,405);assert.equal((await storageCall('/storagez?id=fixture-other','GET',denied)).status,400)});
test('storage missing or changed fixture returns 503',async()=>{for(const row of [null,{...expectedFixture,observedAt:1},{...expectedFixture,state:'UNAVAILABLE'}]){const r=await storageCall('/storagez','GET',fixtureBinding(row));assert.equal(r.status,503);assert.equal((await r.json()).storageState,'FIXTURE_MISMATCH')}});
test('storage missing binding or malformed data fails closed',async()=>{for(const env of [undefined,{},fixtureBinding({...expectedFixture,probeId:'fixture-other'})]){const r=await storageCall('/storagez','GET',env);assert.equal(r.status,503);assert.equal((await r.json()).storageState,'UNAVAILABLE')}});
test('storage suppresses underlying database error details',async()=>{const r=await storageCall('/storagez','GET',{DB:{prepare(){throw Error('fixture-private-secret')}}});assert.equal(r.status,503);assert.doesNotMatch(await r.text(),/fixture-private-secret/);assert.equal(r.headers.get('cache-control'),'no-store')});
