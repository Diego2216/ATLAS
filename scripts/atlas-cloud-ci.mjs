import {createHash} from 'node:crypto';
import {readFileSync,lstatSync,realpathSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {join,dirname,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const pins=Object.freeze({
 'cloudflare/worker.mjs':'7cf9cbe5e4bd2e6c8381342c15bfbf56887b5930',
 'cloudflare/wrangler.jsonc':'8d00c6a6d14e31bd1424b23de65d7fdf4e0db200',
 'cloudflare/probe-store.mjs':'996b948f29729658d03559091206d9ae36da159e',
 'cloudflare/migrations/0001_technical_probe.sql':'1aa5f33c2cbb3c81e1f3d8ab38d358bb43c74770',
 'cloudflare/tests/probe-store.test.mjs':'b77a8baca3e0c479d07493062b96c6c10e5da14e',
 'cloudflare/tests/worker.test.mjs':'e455a443200816c21500b6258bbf9727dc0a3abe'
});
const hash=bytes=>createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
function checked(root,path,expected){
 let file=root;const parts=path.split('/');
 for(const [i,part] of parts.entries()){
  file=join(file,part);let entry;
  try{entry=lstatSync(file)}catch{throw Error('Missing or unreadable: '+path)}
  if(entry.isSymbolicLink()||(i===parts.length-1?!entry.isFile():!entry.isDirectory())||realpathSync(file)!==file)throw Error('Unsafe path: '+path);
 }
 const bytes=readFileSync(file);if(hash(bytes)!==expected)throw Error('Hash mismatch: '+path);return bytes;
}
// Fixed local test runner only: no Wrangler, cloud credentials, deployment, or arbitrary commands.
export function runCloudCI(root){
 const report={schema:'atlas.cloud.ci.v1',scope:'technical-probe',node:process.version,status:'blocked',checkedFiles:0,totalFiles:Object.keys(pins).length,tests:null,automaticPromotion:false,cloudValidated:false};
 let stage;
 try{
  if(process.versions.node.split('.')[0]!=='22')throw Error('Node 22 required');
  const base=realpathSync(root);stage=mkdtempSync(join(tmpdir(),'atlas-cloud-ci-'));
  for(const [path,expected] of Object.entries(pins)){
   const bytes=checked(base,path,expected),target=join(stage,path);mkdirSync(dirname(target),{recursive:true,mode:0o700});writeFileSync(target,bytes,{flag:'wx',mode:0o600});report.checkedFiles++;
  }
  const result=spawnSync(process.execPath,['--experimental-sqlite','--test','--test-reporter=tap','cloudflare/tests/worker.test.mjs','cloudflare/tests/probe-store.test.mjs'],{cwd:stage,env:{PATH:''},shell:false,timeout:30000,maxBuffer:1024*1024,encoding:'utf8'});
  report.exitCode=result.status;report.signal=result.signal??null;
  const output=result.stdout??'',counts={};
  for(const name of ['tests','pass','fail','cancelled','skipped','todo']){
   const matches=[...output.matchAll(new RegExp('^# '+name+' (\\d+)\\r?$','gm'))];
   if(matches.length!==1){report.status='failed';report.reason='Test summary not confirmed';return report}
   counts[name]=Number(matches[0][1]);
  }
  report.tests=counts;
  report.status=!result.error&&result.status===0&&counts.tests===19&&counts.pass===19&&['fail','cancelled','skipped','todo'].every(k=>counts[k]===0)?'passed':'failed';
  return report;
 }catch(e){report.reason=e.message;return report}
 finally{if(stage)rmSync(stage,{recursive:true,force:true})}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv.length!==2){console.error('No arguments accepted');process.exitCode=1}else{
  const report=runCloudCI(fileURLToPath(new URL('../',import.meta.url)));console.log(JSON.stringify(report,null,2));if(report.status!=='passed')process.exitCode=1;
 }
}
