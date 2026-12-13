// Offline technical fixture analytics; not market statistics or operational evidence.
const states=['VERIFIED','UNAVAILABLE','FIXTURE_MISMATCH','UNKNOWN'];
const invalid=()=>{throw Error('Invalid technical observations')};
export function technicalReport(samples,now){
 if(!Number.isSafeInteger(now)||now<1||!Array.isArray(samples)||samples.length>60)invalid();
 const counts=Object.fromEntries(states.map(s=>[s,0]));let previous=0;
 for(const row of samples){
  if(!row||Object.getPrototypeOf(row)!==Object.prototype||Reflect.ownKeys(row).length!==2||!['at','state'].every(k=>Object.hasOwn(row,k)&&Object.hasOwn(Object.getOwnPropertyDescriptor(row,k),'value'))||!Number.isSafeInteger(row.at)||row.at<=previous||row.at>now||!states.includes(row.state))invalid();
  counts[row.state]++;previous=row.at;
 }
 const total=samples.length,known=total-counts.UNKNOWN;
 return {schema:'atlas.cloud.report.v1',scope:'technical-probe',source:'synthetic-fixtures',total,known,counts,verifiedShare:known?counts.VERIFIED/known:null,unknownShare:total?counts.UNKNOWN/total:null,stale:!total||now-previous>300000,continuousAvailabilityVerified:false,operationalReady:false};
}
export function projectReport(samples,now){
 const r=technicalReport(samples,now);
 return {schema:'atlas.cloud.panel-fixture.v1',source:r.source,observations:r.total,verified:r.counts.VERIFIED,failed:r.counts.UNAVAILABLE+r.counts.FIXTURE_MISMATCH,unknown:r.counts.UNKNOWN,verifiedShare:r.stale?null:r.verifiedShare,stale:r.stale,cloudValidated:false,execution:'disabled'};
}
