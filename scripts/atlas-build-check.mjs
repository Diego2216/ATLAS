import {runCI} from './atlas-ci.mjs';
import {runCloudCI} from './atlas-cloud-ci.mjs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
// Local preflight only. No deployment or cloud access, even on success.
export function summarizeBuild(core,cloud){
 const corePassed=core?.schema==='atlas.ci.v1'&&core.mode==='candidate'&&core.status==='passed'&&core.checkedFiles===29&&core.phases?.length===3&&['recipe','manifest','smoke'].every((name,i)=>core.phases[i]?.name===name&&core.phases[i]?.status==='passed'&&core.phases[i]?.exitCode===0);
 const cloudPassed=cloud?.schema==='atlas.cloud.ci.v1'&&cloud.scope==='technical-probe'&&cloud.status==='passed'&&cloud.checkedFiles===14&&cloud.totalFiles===14&&cloud.exitCode===0&&cloud.tests?.tests===68&&cloud.tests?.pass===68&&['fail','cancelled','skipped','todo'].every(k=>cloud.tests[k]===0);
 return {schema:'atlas.build.check.v1',status:corePassed&&cloudPassed?'passed':core?.status==='failed'||cloud?.status==='failed'?'failed':'blocked',corePassed,cloudPassed,core,cloud,cloudValidated:false,automaticPromotion:false};
}
export function runBuildCheck(root){
 // Independent checks: a blocked Core never hides the cloud probe result.
 const core=runCI(root,'candidate'),cloud=runCloudCI(root);
 return summarizeBuild(core,cloud);
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv.length!==2){console.error('No arguments accepted');process.exitCode=1}else{
  const report=runBuildCheck(fileURLToPath(new URL('../',import.meta.url)));
  console.log(JSON.stringify(report,null,2));if(report.status!=='passed')process.exitCode=1;
 }
}
