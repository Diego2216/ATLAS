import {createHash} from 'node:crypto';
import {readFileSync,lstatSync,realpathSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const core='Dockerfile store.mjs readiness.mjs technical-service-state.mjs server.mjs login.mjs candidate-entry.mjs progress.html progress.js mobile.html mobile-client.js mobile-status.mjs mobile-history.mjs public-collector-control.mjs public-collector-control-file.mjs mobile-recovery.mjs mobile-manifest.webmanifest mobile-icon.svg mobile-sw.js'.split(' ').map(x=>'core/'+x);
export const expectedPaths=Object.freeze([...core,'src/deriv-config.js','src/public-feed.js'].sort());
export function blobHash(bytes){return createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')}
export function verifyCandidate(root,manifest){
 if(manifest?.schema!=='atlas.candidate.manifest.v1'||!/^[0-9a-f]{40}$/.test(manifest.sourceCommit??'')||!manifest.files||Object.keys(manifest.files).sort().join('\n')!==expectedPaths.join('\n')||expectedPaths.some(p=>!/^[0-9a-f]{40}$/.test(manifest.files[p])))throw Error('Invalid candidate manifest');
 const base=realpathSync(root),results=[];
 for(const path of expectedPaths){
  const file=join(base,path);let status;
  try{const parent=lstatSync(join(base,path.split('/')[0])),entry=lstatSync(file);if(!parent.isDirectory()||parent.isSymbolicLink()||!entry.isFile()||entry.isSymbolicLink()||realpathSync(file)!==file)status='unsafe';else status=blobHash(readFileSync(file))===manifest.files[path]?'match':'changed'}catch(e){status=e.code==='ENOENT'?'missing':'unreadable'}
  results.push({path,status});
 }
 const matched=results.filter(r=>r.status==='match').length;
 return {schema:'atlas.candidate.verification.v1',sourceCommit:manifest.sourceCommit,matched,total:results.length,verified:matched===results.length,results};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=fileURLToPath(new URL('../',import.meta.url));
 try{const report=verifyCandidate(root,JSON.parse(readFileSync(join(root,'core/candidate-manifest.json'),'utf8')));console.log(JSON.stringify(report,null,2));if(!report.verified)process.exitCode=1}catch(e){console.error('Candidate verification failed:',e.message);process.exitCode=1}
}
