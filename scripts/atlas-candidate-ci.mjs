// Scoped offline regression. Not a deployment or a provider quota check.
import {createHash} from 'node:crypto';
import {readFileSync,realpathSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const pins={
 'cloudflare/infra-status.mjs':'d3efd2256e2bba0e4dace8c1a87b15e5f53dfc79',
 'cloudflare/infra-status.test.mjs':'3032b9ebdeb9743dc0969ec1803a70b75eb0de19',
 'cloudflare/migrations/0002_technical_observations.sql':'a24456ab938dc585d1b7688cf14709a7628df938',
 'cloudflare/migrations/0003_technical_slot_claims.sql':'65d97f94d86fea7977bdbddfe15ed7c45f2bc5a9',
 'cloudflare/observation-review.mjs':'3e40f7104504f2d51fbf0dac86bbaa989e2f37bd',
 'cloudflare/schedule-gate-candidate.mjs':'2e32798b6c8ae87f0beb8da516b012905a4dc3b4',
 'cloudflare/scheduled-ledger-candidate.mjs':'f8c9d2faf78629e4ef0b3cb4db0ee60c680bab20',
 'cloudflare/scheduled-probe-candidate.mjs':'98ef111848b25eb5cdf0b51693e676b6f41b6383',
 'cloudflare/tests/observation-review.test.mjs':'70d4425eb1d56dd65283f91686d760915bc8fd05',
 'cloudflare/tests/schedule-gate-candidate.test.mjs':'2b8a79af0320924e715ade223e6c8e497d43dd5b',
 'cloudflare/tests/scheduled-ledger-candidate.test.mjs':'88d3f8c764ed92163e04b96b45999d9a281eb688',
 'cloudflare/tests/scheduled-probe-candidate.test.mjs':'ebcc07a99f2ef6a4133154db55dcb7e9d81911cf',
 'cloudflare/runtime-probe-candidate.mjs':'ae9f1e10aed22ea09c63e906a5b5a59a3bb8f23a',
 'cloudflare/migrations/0004_technical_runtime_checks.sql':'5ceadd005098100e24f3ff0313770edbcbfc0155',
 'cloudflare/worker.mjs':'fbcd2cf584ad5d86ed43e81bab63d10f605011c6',
 'cloudflare/probe-store.mjs':'996b948f29729658d03559091206d9ae36da159e',
 'cloudflare/tests/runtime-probe-candidate.test.mjs':'72cd77bb58805c49841aac5c0e943ea60d79195d',
 'cloudflare/worker-scheduled-candidate.mjs':'1bfbb3b037b249d191043eec44ed2e2e11f1dc67',
 'cloudflare/tests/worker-scheduled-candidate.test.mjs':'7711e530287342394209c44e5cd3e00998878caa',
 'cloudflare/runtime-day-review.sql':'d213d2556757ca311dec3491eba625b930917948',
 'cloudflare/tests/runtime-day-review.test.mjs':'8f32d848a2964fd1402d2c3995e84cdac5336b82',
 'cloudflare/wrangler.scheduled-candidate.jsonc':'1dba11647a313986e8dfd7ab204084736c121a83'
};
const hash=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const report={schema:'atlas.candidate.ci.v1',scope:'offline-technical',status:'blocked',checkedFiles:0,tests:null,cloudValidated:false,automaticPromotion:false};
let stage;
try{
 if(process.argv.length!==2||process.versions.node.split('.')[0]!=='22')throw Error('Requires Node 22 and no arguments');
 const root=realpathSync(fileURLToPath(new URL('../',import.meta.url)));
 stage=mkdtempSync(join(tmpdir(),'atlas-candidate-ci-'));
 for(const [path,expected] of Object.entries(pins)){
  const source=join(root,path);if(realpathSync(source)!==source)throw Error('Unsafe source: '+path);
  const bytes=readFileSync(source);if(hash(bytes)!==expected)throw Error('Hash mismatch: '+path);
  const dest=join(stage,path);mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,bytes,{flag:'wx',mode:0o600});report.checkedFiles++;
 }
 const run=spawnSync(process.execPath,['--experimental-sqlite','--test','--test-reporter=tap',...Object.keys(pins).filter(p=>p.endsWith('.test.mjs'))],{cwd:stage,env:{PATH:''},shell:false,timeout:30000,maxBuffer:1048576,encoding:'utf8'});
 const counts={};for(const name of ['tests','pass','fail','cancelled','skipped','todo']){
  const matches=[...(run.stdout??'').matchAll(new RegExp('^# '+name+' (\\d+)\\r?$','gm'))];if(matches.length!==1)throw Error('Unconfirmed test summary');counts[name]=Number(matches[0][1]);
 }
 report.tests=counts;report.status=!run.error&&run.status===0&&counts.tests===83&&counts.pass===83&&['fail','cancelled','skipped','todo'].every(k=>counts[k]===0)?'passed':'failed';
}catch(e){report.reason=e.message}
finally{if(stage)rmSync(stage,{recursive:true,force:true})}
console.log(JSON.stringify(report,null,2));if(report.status!=='passed')process.exitCode=1;
