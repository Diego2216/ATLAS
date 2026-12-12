import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,mkdirSync,copyFileSync,appendFileSync,symlinkSync,writeFileSync,existsSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {runCI} from '../../scripts/atlas-ci.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
function fixture(t){
 const dir=mkdtempSync(join(tmpdir(),'atlas-ci-fixture-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
 for(const p of ['core/Dockerfile','core/candidate-manifest.json','core/tests/candidate-docker-static.test.mjs']){mkdirSync(dirname(join(dir,p)),{recursive:true});copyFileSync(join(root,p),join(dir,p))}
 return dir;
}
test('recipe runs pinned real tests and never grants promotion',t=>{
 const r=runCI(fixture(t),'recipe');assert.equal(r.status,'passed');assert.equal(r.checkedFiles,3);assert.deepEqual(r.phases.map(p=>[p.name,p.status,p.exitCode]),[['recipe','passed',0]]);assert.equal(r.automaticPromotion,false);assert.equal(r.cloudValidated,false);
});
test('unknown mode is rejected without any phase',t=>{const r=runCI(fixture(t),'npm test');assert.equal(r.status,'blocked');assert.deepEqual(r.phases,[])});
test('changed manifest is rejected before execution',t=>{const dir=fixture(t);appendFileSync(join(dir,'core/candidate-manifest.json'),' ');const r=runCI(dir,'recipe');assert.equal(r.status,'blocked');assert.match(r.reason,/Hash mismatch/);assert.deepEqual(r.phases,[])});
test('changed test cannot run arbitrary source',t=>{const dir=fixture(t);appendFileSync(join(dir,'core/tests/candidate-docker-static.test.mjs'),'\nthrow Error("unreviewed code")');const r=runCI(dir,'recipe');assert.equal(r.status,'blocked');assert.match(r.reason,/Hash mismatch/);assert.deepEqual(r.phases,[])});
test('symlink to identical recipe is rejected',t=>{const dir=fixture(t),path=join(dir,'core/Dockerfile');rmSync(path);symlinkSync(join(root,'core/Dockerfile'),path);const r=runCI(dir,'recipe');assert.equal(r.status,'blocked');assert.match(r.reason,/Unsafe path/);assert.deepEqual(r.phases,[])});
test('candidate mode refuses incomplete package before any phase',t=>{const r=runCI(fixture(t),'candidate');assert.equal(r.status,'blocked');assert.match(r.reason,/Missing or unreadable: core\/store.mjs/);assert.deepEqual(r.phases,[])});
test('unlisted test is not executed or staged',t=>{const dir=fixture(t),marker=join(dir,'unexpected');writeFileSync(join(dir,'core/tests/extra.test.mjs'),'import {writeFileSync} from "node:fs";writeFileSync('+JSON.stringify(marker)+',"ran");throw Error("unexpected")');const r=runCI(dir,'recipe');assert.equal(r.status,'passed');assert.equal(r.checkedFiles,3);assert.equal(existsSync(marker),false)});
