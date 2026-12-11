import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,symlinkSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {blobHash,expectedPaths,verifyCandidate} from '../../scripts/verify-candidate.mjs';
function fixture(t){const root=mkdtempSync(join(tmpdir(),'atlas-manifest-'));t.after(()=>rmSync(root,{recursive:true,force:true}));for(const d of ['core','src'])mkdirSync(join(root,d));const files={};for(const p of expectedPaths){const bytes=Buffer.from('fixture:'+p);writeFileSync(join(root,p),bytes);files[p]=blobHash(bytes)}return {root,manifest:{schema:'atlas.candidate.manifest.v1',sourceCommit:'a'.repeat(40),files}}}
test('Git blob hashing matches known empty blob',()=>assert.equal(blobHash(Buffer.alloc(0)),'e69de29bb2d1d6434b8b29ae775ad8c2e48c5391'));
test('complete approved fixture passes',t=>{const {root,manifest}=fixture(t);const r=verifyCandidate(root,manifest);assert.equal(r.verified,true);assert.equal(r.matched,21)});
test('changed and missing files fail closed',t=>{const {root,manifest}=fixture(t);writeFileSync(join(root,'core/login.mjs'),'changed');rmSync(join(root,'core/server.mjs'));const r=verifyCandidate(root,manifest);assert.equal(r.verified,false);assert.equal(r.matched,19);assert.equal(r.results.find(x=>x.path==='core/login.mjs').status,'changed');assert.equal(r.results.find(x=>x.path==='core/server.mjs').status,'missing')});
test('symlink is rejected even when target has matching content',t=>{const {root,manifest}=fixture(t),p=join(root,'core/login.mjs'),target=join(root,'target');writeFileSync(target,readFileSync(p));rmSync(p);symlinkSync(target,p);const r=verifyCandidate(root,manifest);assert.equal(r.verified,false);assert.equal(r.results.find(x=>x.path==='core/login.mjs').status,'unsafe')});
test('invalid manifests cannot expand or shrink the allowlist',t=>{const {root,manifest}=fixture(t);assert.throws(()=>verifyCandidate(root,{...manifest,files:{...manifest.files,'core/terminal.html':'a'.repeat(40)}}),/Invalid/);delete manifest.files['core/server.mjs'];assert.throws(()=>verifyCandidate(root,manifest),/Invalid/)});
test('committed manifest has exact scope and valid blob identifiers',()=>{const m=JSON.parse(readFileSync(new URL('../candidate-manifest.json',import.meta.url),'utf8'));assert.equal(m.schema,'atlas.candidate.manifest.v1');assert.match(m.sourceCommit,/^[0-9a-f]{40}$/);assert.deepEqual(Object.keys(m.files).sort(),expectedPaths);for(const h of Object.values(m.files))assert.match(h,/^[0-9a-f]{40}$/)});
