import {createHash} from 'node:crypto';
import {readFileSync,lstatSync,realpathSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {join,dirname,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const manifestPath='core/candidate-manifest.json',manifestBlob='e8422a479cd1569cb67bdb2de50aa6b90436a4a5';
const recipe='core/tests/candidate-docker-static.test.mjs';
const pins=Object.freeze({
 [recipe]:'f1e87176282760db74c7e3e97704d6078fed1ad5',
 'scripts/verify-candidate.mjs':'9665d8609737c919009714ba99b071cc397d646f',
 'scripts/stage-candidate.mjs':'0a69beaafcd21efe762cc9fe48c1a2c5bcbddd72',
 'scripts/smoke-candidate.mjs':'d0e21dd948ccef2e5e9e27df07afc8699c26126b',
 'core/tests/core-paused-smoke.test.mjs':'29b4f4ea16b5e34e4ede8a913287f53a1ae01966',
 'core/tests/core-authenticated-smoke.test.mjs':'793cc50833827dc612532a2d861860b8a0f2528f',
 'core/tests/mobile-assets-http.test.mjs':'2f929d3d5bc081b3c9a134d41b0ce6ee62c2a7a7'
});
function hash(bytes){return createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')}
function checked(root,path,expected){
 const parts=path.split('/');let current=root;
 for(let i=0;i<parts.length;i++){
  current=join(current,parts[i]);let s;
  try{s=lstatSync(current)}catch{throw Error('Missing or unreadable: '+path)}
  if(s.isSymbolicLink()||(i===parts.length-1?!s.isFile():!s.isDirectory())||realpathSync(current)!==current)throw Error('Unsafe path: '+path);
 }
 const bytes=readFileSync(current);if(hash(bytes)!==expected)throw Error('Hash mismatch: '+path);return bytes;
}
// Only reviewed fixed suites; no arbitrary command arguments or production credentials.
export function runCI(root,mode){
 const report={schema:'atlas.ci.v1',mode,manifestBlob,sourceCommit:null,node:process.version,status:'blocked',checkedFiles:0,phases:[],automaticPromotion:false,cloudValidated:false};
 let stage;
 try{
  if(!['recipe','candidate'].includes(mode))throw Error('Mode must be recipe or candidate');
  if(process.versions.node.split('.')[0]!=='22')throw Error('Node 22 required');
  const base=realpathSync(root),manifestBytes=checked(base,manifestPath,manifestBlob),manifest=JSON.parse(manifestBytes.toString('utf8'));
  report.sourceCommit=manifest.sourceCommit;report.checkedFiles=1;
  const files=mode==='recipe'?{'core/Dockerfile':manifest.files['core/Dockerfile'],[recipe]:pins[recipe]}:{...manifest.files,...pins};
  stage=mkdtempSync(join(tmpdir(),'atlas-ci-'));
  const write=(p,b)=>{const target=join(stage,p);mkdirSync(dirname(target),{recursive:true,mode:0o700});writeFileSync(target,b,{flag:'wx',mode:0o600})};
  write(manifestPath,manifestBytes);
  for(const [path,sha] of Object.entries(files)){write(path,checked(base,path,sha));report.checkedFiles++}
  const phases=[['recipe',['--test',recipe],30000]];
  if(mode==='candidate')phases.push(['manifest',['scripts/verify-candidate.mjs'],30000],['smoke',['scripts/smoke-candidate.mjs'],120000]);
  for(const [name,args,timeout] of phases){
   const run=spawnSync(process.execPath,args,{cwd:stage,env:{PATH:''},timeout,maxBuffer:1024*1024,encoding:'utf8',shell:false});
   const passed=!run.error&&run.status===0;
   report.phases.push({name,status:passed?'passed':'failed',exitCode:run.status,signal:run.signal??null,error:run.error?.code??null});
   if(!passed){report.status='failed';return report}
  }
  report.status='passed';return report;
 }catch(e){report.reason=e.message;return report}
 finally{if(stage)rmSync(stage,{recursive:true,force:true})}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const report=runCI(fileURLToPath(new URL('../',import.meta.url)),process.argv.length===3?process.argv[2]:'invalid');
 console.log(JSON.stringify(report,null,2));if(report.status!=='passed')process.exitCode=1;
}
