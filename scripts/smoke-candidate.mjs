import {readFileSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {blobHash} from './verify-candidate.mjs';
import {stageCandidate} from './stage-candidate.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const suites=Object.freeze({
 'core-paused-smoke.test.mjs':'29b4f4ea16b5e34e4ede8a913287f53a1ae01966',
 'core-authenticated-smoke.test.mjs':'793cc50833827dc612532a2d861860b8a0f2528f',
 'mobile-assets-http.test.mjs':'2f929d3d5bc081b3c9a134d41b0ce6ee62c2a7a7'
});
let stage;
try{
 const manifest=JSON.parse(readFileSync(join(root,'core/candidate-manifest.json'),'utf8'));
 const result=stageCandidate(root,manifest);stage=result.stage;
 const testDir=join(stage,'core/tests');mkdirSync(testDir,{mode:0o700});
 for(const [name,expected] of Object.entries(suites)){
  const bytes=readFileSync(join(root,'core/tests',name));if(blobHash(bytes)!==expected)throw Error('Smoke suite changed: '+name);
  writeFileSync(join(testDir,name),bytes,{flag:'wx',mode:0o600});
 }
 console.log('Running pinned smoke suites on verified staged source: '+result.matched+'/'+result.total);
 const run=spawnSync(process.execPath,['--experimental-sqlite','--test',...Object.keys(suites).map(name=>join(testDir,name))],{cwd:stage,env:{PATH:process.env.PATH??''},stdio:'inherit',timeout:90000});
 if(run.error)throw run.error;
 process.exitCode=run.status===0?0:1;
}catch(e){console.error('Candidate smoke refused or failed: '+e.message);process.exitCode=1}
finally{if(stage)rmSync(stage,{recursive:true,force:true})}
