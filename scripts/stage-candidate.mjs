import {readFileSync,writeFileSync,mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {verifyCandidate,blobHash,expectedPaths} from './verify-candidate.mjs';
export function stageCandidate(root,manifest){
 const source=verifyCandidate(root,manifest);
 if(!source.verified)throw Error('Source verification failed: '+source.matched+'/'+source.total);
 const stage=mkdtempSync(join(tmpdir(),'atlas-candidate-stage-'));
 try{
  for(const dir of ['core','src'])mkdirSync(join(stage,dir),{mode:0o700});
  for(const path of expectedPaths){const bytes=readFileSync(join(root,path));if(blobHash(bytes)!==manifest.files[path])throw Error('Source changed during staging: '+path);writeFileSync(join(stage,path),bytes,{flag:'wx',mode:0o600})}
  const result=verifyCandidate(stage,manifest);if(!result.verified)throw Error('Staged verification failed');
  return {stage,sourceCommit:manifest.sourceCommit,matched:result.matched,total:result.total,automaticPromotion:false};
 }catch(e){rmSync(stage,{recursive:true,force:true});throw e}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=fileURLToPath(new URL('../',import.meta.url));
 try{console.log(JSON.stringify(stageCandidate(root,JSON.parse(readFileSync(join(root,'core/candidate-manifest.json'),'utf8'))),null,2))}catch(e){console.error(e.message);process.exitCode=1}
}
