import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {blobHash,verifyCandidate} from './verify-candidate.mjs';
import {fileURLToPath} from 'node:url';
export const requiredGates=Object.freeze(['source_manifest','local_manifest','core_regression','image_build','image_inventory','isolated_runtime','browser_mobile','tls_session','volume_recovery','uptime_24h','uptime_7d','security_review']);
export function assessGates(report){
 if(report?.schema!=='atlas.candidate.gates.v1'||!/^[a-f0-9]{40}$/.test(report.revision??'')||!report.gates||Object.keys(report.gates).sort().join(',')!==[...requiredGates].sort().join(','))throw Error('Invalid gate report');
 const pending=[];
 for(const id of requiredGates){const gate=report.gates[id];if(!gate||!['verified','pending','failed'].includes(gate.state)||typeof gate.evidence!=='string'||!gate.evidence.trim())throw Error('Invalid gate: '+id);if(gate.state!=='verified')pending.push(id)}
 return {revision:report.revision,total:requiredGates.length,verified:requiredGates.length-pending.length,pending,allEvidenceMarkedVerified:pending.length===0,automaticPromotion:false};
}
// Evidence labels are not independently authenticated; bind them to the reviewed manifest and local bytes.
export function assessRelease(root,report,manifestBytes){
 const gates=assessGates(report),manifest=JSON.parse(manifestBytes.toString('utf8'));
 if(report.manifestBlob!==blobHash(manifestBytes)||report.manifestSourceCommit!==manifest.sourceCommit)throw Error('Evidence manifest binding mismatch');
 const local=verifyCandidate(root,manifest);
 return {...gates,manifestSourceCommit:manifest.sourceCommit,localMatched:local.matched,localTotal:local.total,localVerified:local.verified,reviewPrerequisitesMet:gates.allEvidenceMarkedVerified&&local.verified,automaticPromotion:false};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const root=fileURLToPath(new URL('../',import.meta.url));const report=JSON.parse(readFileSync(new URL('../core/candidate-gates.json',import.meta.url),'utf8'));const result=assessRelease(root,report,readFileSync(new URL('../core/candidate-manifest.json',import.meta.url)));console.log(JSON.stringify(result,null,2));if(!result.reviewPrerequisitesMet)process.exitCode=1}catch(e){console.error(e.message);process.exitCode=1}
}
