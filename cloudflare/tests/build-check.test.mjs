import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,mkdirSync,copyFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {summarizeBuild,runBuildCheck} from '../../scripts/atlas-build-check.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
const core=()=>({schema:'atlas.ci.v1',mode:'candidate',status:'passed',checkedFiles:29,phases:['recipe','manifest','smoke'].map(name=>({name,status:'passed',exitCode:0}))});
const cloud=()=>({schema:'atlas.cloud.ci.v1',scope:'technical-probe',status:'passed',checkedFiles:6,totalFiles:6,exitCode:0,tests:{tests:19,pass:19,fail:0,cancelled:0,skipped:0,todo:0}});
test('two valid reports satisfy local preflight but never authorize deployment',()=>{const r=summarizeBuild(core(),cloud());assert.equal(r.status,'passed');assert.equal(r.automaticPromotion,false);assert.equal(r.cloudValidated,false)});
test('recipe-only success cannot satisfy candidate preflight',()=>{const r=summarizeBuild({...core(),mode:'recipe'},cloud());assert.equal(r.status,'blocked');assert.equal(r.corePassed,false);assert.equal(r.cloudPassed,true)});
test('incomplete inventory or missing phases cannot pass',()=>{for(const c of [{...core(),checkedFiles:28},{...core(),phases:[]},{...core(),phases:core().phases.reverse()}])assert.equal(summarizeBuild(c,cloud()).status,'blocked')});
test('skips and incomplete test count cannot pass cloud preflight',()=>{for(const tests of [{...cloud().tests,skipped:1},{...cloud().tests,pass:18}])assert.equal(summarizeBuild(core(),{...cloud(),tests}).status,'blocked')});
test('explicit failure is preserved and never converted into success',()=>{const r=summarizeBuild({...core(),status:'failed'},cloud());assert.equal(r.status,'failed');assert.equal(r.cloudPassed,true)});
test('missing reports are blocked',()=>assert.equal(summarizeBuild(null,null).status,'blocked'));
test('real partial checkout independently runs probe while blocking missing Core',t=>{
 const dir=mkdtempSync(join(tmpdir(),'atlas-build-fixture-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const paths=['core/candidate-manifest.json','core/Dockerfile','cloudflare/worker.mjs','cloudflare/wrangler.jsonc','cloudflare/probe-store.mjs','cloudflare/migrations/0001_technical_probe.sql','cloudflare/tests/probe-store.test.mjs','cloudflare/tests/worker.test.mjs'];
 for(const p of paths){mkdirSync(dirname(join(dir,p)),{recursive:true});copyFileSync(join(root,p),join(dir,p))}
 const r=runBuildCheck(dir);assert.equal(r.status,'blocked');assert.equal(r.corePassed,false);assert.match(r.core.reason,/Missing or unreadable: core\/store.mjs/);assert.equal(r.cloudPassed,true);assert.equal(r.cloud.tests.pass,19);
});
