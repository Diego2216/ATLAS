import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,mkdirSync,copyFileSync,appendFileSync,symlinkSync,writeFileSync,existsSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {runCloudCI} from '../../scripts/atlas-cloud-ci.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
const files=['cloudflare/worker.mjs','cloudflare/wrangler.jsonc','cloudflare/probe-store.mjs','cloudflare/migrations/0001_technical_probe.sql','cloudflare/tests/probe-store.test.mjs','cloudflare/tests/worker.test.mjs'];
function fixture(t){
 const dir=mkdtempSync(join(tmpdir(),'atlas-cloud-ci-fixture-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
 for(const path of files){mkdirSync(dirname(join(dir,path)),{recursive:true});copyFileSync(join(root,path),join(dir,path))}return dir;
}
test('fixed probe suites run and report 19 actual passing tests',t=>{
 const r=runCloudCI(fixture(t));assert.equal(r.status,'passed');assert.equal(r.checkedFiles,6);assert.deepEqual(r.tests,{tests:19,pass:19,fail:0,cancelled:0,skipped:0,todo:0});assert.equal(r.automaticPromotion,false);assert.equal(r.cloudValidated,false);
});
test('missing migration prevents test execution',t=>{const dir=fixture(t);rmSync(join(dir,files[3]));const r=runCloudCI(dir);assert.equal(r.status,'blocked');assert.equal(r.tests,null);assert.match(r.reason,/Missing or unreadable/)});
test('changed Worker rejected before executing any suite',t=>{const dir=fixture(t);appendFileSync(join(dir,files[0]),'\nthrow Error("unreviewed")');const r=runCloudCI(dir);assert.equal(r.status,'blocked');assert.equal(r.tests,null);assert.match(r.reason,/Hash mismatch/)});
test('changed tests and configuration rejected',t=>{for(const path of [files[1],files[4]]){const dir=fixture(t);appendFileSync(join(dir,path),' ');const r=runCloudCI(dir);assert.equal(r.status,'blocked');assert.equal(r.tests,null);assert.match(r.reason,/Hash mismatch/)}});
test('symlink to identical source rejected',t=>{const dir=fixture(t),path=join(dir,files[2]);rmSync(path);symlinkSync(join(root,files[2]),path);const r=runCloudCI(dir);assert.equal(r.status,'blocked');assert.equal(r.tests,null);assert.match(r.reason,/Unsafe path/)});
test('unlisted executable files are excluded from private staging',t=>{const dir=fixture(t),marker=join(dir,'unexpected');writeFileSync(join(dir,'cloudflare/tests/extra.test.mjs'),'import {writeFileSync} from "node:fs";writeFileSync('+JSON.stringify(marker)+',"ran");throw Error("unexpected")');const r=runCloudCI(dir);assert.equal(r.status,'passed');assert.equal(r.checkedFiles,6);assert.equal(existsSync(marker),false)});
