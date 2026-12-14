// Combined local preflight; never uploads, deploys or starts GitHub Actions.
import {createHash} from 'node:crypto';
import {readFileSync,realpathSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join,resolve} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const gates=[
 {name:'original',path:'scripts/atlas-build-check.mjs',sha:'556f210b24d8682f370afc7d284749ec31fabf5f'},
 {name:'candidate',path:'scripts/atlas-candidate-ci.mjs',sha:'7fb3116270b237819015cb8973b5d700deb38c74'}
];
const hash=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const countsOK=(x,n)=>x?.tests===n&&x.pass===n&&['fail','cancelled','skipped','todo'].every(k=>x[k]===0);
export function accepted(name,r){
 if(r?.status!=='passed'||r.cloudValidated!==false||r.automaticPromotion!==false)return false;
 if(name==='original')return r.schema==='atlas.build.check.v1'&&r.corePassed===true&&r.cloudPassed===true&&r.core?.checkedFiles===29&&r.cloud?.checkedFiles===16&&countsOK(r.cloud.tests,76);
 if(name==='candidate')return r.schema==='atlas.candidate.ci.v1'&&r.scope==='offline-technical'&&r.checkedFiles===19&&countsOK(r.tests,69);
 return false;
}
function runGate(base,gate){
 try{
  const path=join(base,gate.path);if(realpathSync(path)!==path||hash(readFileSync(path))!==gate.sha)throw Error('Runner integrity mismatch');
  const run=spawnSync(process.execPath,[path],{cwd:base,env:{PATH:''},timeout:240000,maxBuffer:1048576,encoding:'utf8',shell:false});
  if(run.error||run.signal)throw Error('Runner did not complete');
  const report=JSON.parse(run.stdout);
  return {name:gate.name,status:run.status===0&&accepted(gate.name,report)?'passed':report?.status==='blocked'?'blocked':'failed',report};
 }catch{return {name:gate.name,status:'blocked',reason:'Runner unavailable, unverified or invalid output'}}
}
export function summarize(gates){
 const complete=Array.isArray(gates)&&gates.length===2&&gates[0]?.name==='original'&&gates[1]?.name==='candidate'&&gates.every(g=>g.status==='passed'&&accepted(g.name,g.report));
 return {schema:'atlas.zero-cost-build.v1',status:complete?'passed':Array.isArray(gates)&&gates.some(g=>g.status==='failed')?'failed':'blocked',gates,cloudValidated:false,automaticPromotion:false};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const report=process.argv.length===2&&process.versions.node.split('.')[0]==='22'?summarize(gates.map(g=>runGate(realpathSync(root),g))):summarize([]);
 console.log(JSON.stringify(report,null,2));if(report.status!=='passed')process.exitCode=1;
}
