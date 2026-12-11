import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {blobHash,expectedPaths} from '../../scripts/verify-candidate.mjs';
import {assessRelease,requiredGates} from '../../scripts/check-candidate-gates.mjs';
function fixture(t){
 const root=mkdtempSync(join(tmpdir(),'atlas-release-binding-'));t.after(()=>rmSync(root,{recursive:true,force:true}));
 for(const d of ['core','src'])mkdirSync(join(root,d));const files={};
 for(const p of expectedPaths){const b=Buffer.from('fixture:'+p);writeFileSync(join(root,p),b);files[p]=blobHash(b)}
 const manifest={schema:'atlas.candidate.manifest.v1',sourceCommit:'a'.repeat(40),files},bytes=Buffer.from(JSON.stringify(manifest));
 const report={schema:'atlas.candidate.gates.v1',revision:'b'.repeat(40),manifestSourceCommit:manifest.sourceCommit,manifestBlob:blobHash(bytes),gates:Object.fromEntries(requiredGates.map(id=>[id,{state:'verified',evidence:'fixture only'}]))};
 return {root,report,bytes};
}
test('matching manifest and complete marks allow review, never automatic promotion',t=>{const f=fixture(t),r=assessRelease(f.root,f.report,f.bytes);assert.equal(r.localMatched,21);assert.equal(r.reviewPrerequisitesMet,true);assert.equal(r.automaticPromotion,false)});
test('changed runtime blocks review even with complete evidence marks',t=>{const f=fixture(t);writeFileSync(join(f.root,'core/server.mjs'),'changed');const r=assessRelease(f.root,f.report,f.bytes);assert.equal(r.localVerified,false);assert.equal(r.reviewPrerequisitesMet,false);assert.equal(r.localMatched,20)});
test('different manifest bytes or source revision are rejected',t=>{const f=fixture(t);assert.throws(()=>assessRelease(f.root,f.report,Buffer.concat([f.bytes,Buffer.from('\n')])),/binding mismatch/);assert.throws(()=>assessRelease(f.root,{...f.report,manifestSourceCommit:'c'.repeat(40)},f.bytes),/binding mismatch/)});
test('pending evidence blocks review even with intact local files',t=>{const f=fixture(t);f.report.gates.image_build.state='pending';const r=assessRelease(f.root,f.report,f.bytes);assert.equal(r.localVerified,true);assert.equal(r.reviewPrerequisitesMet,false);assert.equal(r.automaticPromotion,false)});
