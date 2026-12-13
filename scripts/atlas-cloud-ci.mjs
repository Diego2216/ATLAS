import {createHash} from 'node:crypto';
import {readFileSync,lstatSync,realpathSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {join,dirname,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const pins=Object.freeze({
 'cloudflare/worker.mjs':'fbcd2cf584ad5d86ed43e81bab63d10f605011c6',
 'cloudflare/wrangler.jsonc':'5875ff33e4879fbabdb847ce9ff315abfaf481dc',
 'cloudflare/probe-store.mjs':'996b948f29729658d03559091206d9ae36da159e',
 'cloudflare/migrations/0001_technical_probe.sql':'1aa5f33c2cbb3c81e1f3d8ab38d358bb43c74770',
 'cloudflare/tests/probe-store.test.mjs':'b77a8baca3e0c479d07493062b96c6c10e5da14e',
 'cloudflare/tests/worker.test.mjs':'ed33a9cfa2fb96486a514a19a253f4f031fdd5ae',
 'cloudflare/d1-verify.sql':'4dfdb145eddcd4b514fdd9d9d306b92c2667818b',
 'cloudflare/tests/d1-verify.test.mjs':'a34f1fb1f92a6bd04a2efec2ec8fcd2e2dc7aabe',
 'cloudflare/probe-monitor.mjs':'8dea9bced6d1d9270f6064def420078f28fe1912',
 'cloudflare/tests/probe-monitor.test.mjs':'12d50e31d662b997795292c5090207c7062c871b',
 'cloudflare/probe-policy.mjs':'7944fd709e06643ad515305ba1babca30988605b',
 'cloudflare/tests/probe-policy.test.mjs':'b6a5063ea4e9b980614624573d1327133b5558c5',
 'cloudflare/probe-snapshot.mjs':'0e226f6e7568680aab373de3e88ca551e8e52b53',
 'cloudflare/tests/probe-snapshot.test.mjs':'f8c9530727c84ee3cba4c1b6cdea5a92bfba05e5',
 'cloudflare/probe-report.mjs':'849788e8d3d1392d57037833b7f4ce3319bbf793',
 'cloudflare/tests/probe-report.test.mjs':'9f9c86f3099798c70ccbea5d6b5803aa01bafee8'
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
  const result=spawnSync(process.execPath,['--experimental-sqlite','--test','--test-reporter=tap','cloudflare/tests/worker.test.mjs','cloudflare/tests/probe-store.test.mjs','cloudflare/tests/d1-verify.test.mjs','cloudflare/tests/probe-monitor.test.mjs','cloudflare/tests/probe-policy.test.mjs','cloudflare/tests/probe-snapshot.test.mjs','cloudflare/tests/probe-report.test.mjs'],{cwd:stage,env:{PATH:''},shell:false,timeout:30000,maxBuffer:1024*1024,encoding:'utf8'});
  report.exitCode=result.status;report.signal=result.signal??null;
  const output=result.stdout??'',counts={};
  for(const name of ['tests','pass','fail','cancelled','skipped','todo']){
   const matches=[...output.matchAll(new RegExp('^# '+name+' (\\d+)\\r?$','gm'))];
   if(matches.length!==1){report.status='failed';report.reason='Test summary not confirmed';return report}
   counts[name]=Number(matches[0][1]);
  }
  report.tests=counts;
  report.status=!result.error&&result.status===0&&counts.tests===76&&counts.pass===76&&['fail','cancelled','skipped','todo'].every(k=>counts[k]===0)?'passed':'failed';
  return report;
 }catch(e){report.reason=e.message;return report}
 finally{if(stage)rmSync(stage,{recursive:true,force:true})}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv.length!==2){console.error('No arguments accepted');process.exitCode=1}else{
  const report=runCloudCI(fileURLToPath(new URL('../',import.meta.url)));console.log(JSON.stringify(report,null,2));if(report.status!=='passed')process.exitCode=1;
 }
}
