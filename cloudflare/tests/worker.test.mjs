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
test('configuration has no public routes, preview URLs, bindings or triggers',()=>{const config=JSON.parse(readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8'));assert.deepEqual(config,{name:'atlas-technical-probe',main:'worker.mjs',compatibility_date:'2025-04-01',workers_dev:false,preview_urls:false})});
test('request headers do not disclose tokens or cookies',async()=>{const r=await call('/healthz','GET',{Authorization:'Bearer fixture-secret',Cookie:'fixture=private'});const body=await r.text();assert.equal(r.status,200);assert.doesNotMatch(body,/fixture-secret|private/);assert.equal(r.headers.get('set-cookie'),null)});
