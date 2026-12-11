import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
export const requiredGates=Object.freeze(['source_manifest','local_manifest','core_regression','image_build','image_inventory','isolated_runtime','browser_mobile','tls_session','volume_recovery','uptime_24h','uptime_7d','security_review']);
export function assessGates(report){
 if(report?.schema!=='atlas.candidate.gates.v1'||!/^[a-f0-9]{40}$/.test(report.revision??'')||!report.gates||Object.keys(report.gates).sort().join(',')!==[...requiredGates].sort().join(','))throw Error('Invalid gate report');
 const pending=[];
 for(const id of requiredGates){const gate=report.gates[id];if(!gate||!['verified','pending','failed'].includes(gate.state)||typeof gate.evidence!=='string'||!gate.evidence.trim())throw Error('Invalid gate: '+id);if(gate.state!=='verified')pending.push(id)}
 return {revision:report.revision,total:requiredGates.length,verified:requiredGates.length-pending.length,pending,allEvidenceMarkedVerified:pending.length===0,automaticPromotion:false};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const report=JSON.parse(readFileSync(new URL('../core/candidate-gates.json',import.meta.url),'utf8'));const result=assessGates(report);console.log(JSON.stringify(result,null,2));if(!result.allEvidenceMarkedVerified)process.exitCode=1}catch(e){console.error(e.message);process.exitCode=1}
}
