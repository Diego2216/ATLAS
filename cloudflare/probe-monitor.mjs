// Offline technical diagnostic only. No network, timers, credentials or persistence.
export async function observeStorage(response){
 try{
  if(response.headers.get('cache-control')!=='no-store')return 'UNKNOWN';
  const body=await response.json();
  if(Object.keys(body).sort().join(',')!=='coreIntegrated,execution,operationalReady,schema,scope,storageState'||body.schema!=='atlas.cloud.storage.v1'||body.scope!=='technical-probe'||body.coreIntegrated!==false||body.execution!=='disabled'||body.operationalReady!==false)return 'UNKNOWN';
  if(response.status===200&&body.storageState==='VERIFIED')return 'VERIFIED';
  if(response.status===503&&['UNAVAILABLE','FIXTURE_MISMATCH'].includes(body.storageState))return body.storageState;
 }catch{}
 return 'UNKNOWN';
}
export function summarizeProbe(samples,now){
 if(!Number.isSafeInteger(now)||now<1||!Array.isArray(samples)||samples.length>60)throw Error('Invalid diagnostic window');
 let previous=0,failures=0,recoveries=0,priorState='UNKNOWN';
 for(const sample of samples){
  if(!sample||Object.keys(sample).sort().join(',')!=='at,state'||!Number.isSafeInteger(sample.at)||sample.at<=previous||sample.at>now||!['VERIFIED','UNAVAILABLE','FIXTURE_MISMATCH','UNKNOWN'].includes(sample.state))throw Error('Invalid observation');
  if(sample.state==='UNAVAILABLE'||sample.state==='FIXTURE_MISMATCH')failures++;
  if(sample.state==='VERIFIED'&&['UNAVAILABLE','FIXTURE_MISMATCH'].includes(priorState))recoveries++;
  previous=sample.at;priorState=sample.state;
 }
 const stale=!samples.length||now-previous>300000;
 return {schema:'atlas.cloud.monitor.v1',scope:'technical-probe',state:stale?'UNKNOWN':priorState,samples:samples.length,failures,recoveries,stale,continuousAvailabilityVerified:false};
}
