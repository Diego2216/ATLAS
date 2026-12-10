// Round 018: independent public Core observer; never authorizes or repairs execution.
export const PUBLIC_HEALTH_URL='https://atlas-core-preview.onrender.com/healthz';
const stamp=x=>Number.isSafeInteger(x)&&x>0;
const reasons={REACHABLE:['public_ready'],DEGRADED:['public_feed_unready'],UNAVAILABLE:['http_failure','core_unhealthy','probe_failed'],UNVERIFIED:['invalid_response','stale_response']};
export async function probePublicCore({fetcher=fetch,clock=Date.now}={}){
 let status='UNAVAILABLE',reason='probe_failed';
 try{
  const r=await fetcher(PUBLIC_HEALTH_URL,{method:'GET',redirect:'error',cache:'no-store',headers:{accept:'application/json'},signal:AbortSignal.timeout(90000)});
  if(r.status!==200)reason='http_failure';
  else{
   let data;try{data=await r.json();}catch{}
   const now=clock();
   if(!data||data.service!=='atlas-core'||data.execution!=='disabled'||typeof data.healthy!=='boolean'||!stamp(data.checkedAt)) {status='UNVERIFIED';reason='invalid_response';}
   else if(!stamp(now)||data.checkedAt>now||now-data.checkedAt>120000){status='UNVERIFIED';reason='stale_response';}
   else if(!data.healthy)reason='core_unhealthy';
   else if(data.ready!==true){status='DEGRADED';reason='public_feed_unready';}
   else {status='REACHABLE';reason='public_ready';}
  }
 }catch{}
 return {scope:'PUBLIC_CORE_ONLY',observedAt:clock(),status,reason};
}
export function createWatchdog({clock=Date.now,maxAgeMs=180000,failuresRequired=3,recoveriesRequired=2}={}){
 if(typeof clock!=='function'||!Number.isSafeInteger(maxAgeMs)||maxAgeMs<1000||maxAgeMs>900000||![failuresRequired,recoveriesRequired].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=10))throw Error('Invalid watchdog configuration');
 let last=null,failures=0,recoveries=0,incident=false,lastClock=0,fault=false;
 function time(){const t=clock();if(!stamp(t)||t<lastClock){fault=true;return null;}lastClock=t;return fault?null:t;}
 function observe(r){
  const t=time();if(t===null||r?.scope!=='PUBLIC_CORE_ONLY'||!stamp(r.observedAt)||r.observedAt>t||t-r.observedAt>maxAgeMs||
   (last&&r.observedAt<=last.observedAt)||!Object.hasOwn(reasons,r.status)||!reasons[r.status].includes(r.reason))return false;
  if(last&&r.observedAt-last.observedAt>maxAgeMs){failures=0;recoveries=0;}
  last={observedAt:r.observedAt,status:r.status,reason:r.reason};
  if(r.status==='REACHABLE'){failures=0;recoveries=Math.min(recoveries+1,recoveriesRequired);if(recoveries>=recoveriesRequired)incident=false;}
  else{recoveries=0;if(r.status==='DEGRADED')failures=0;else{failures=Math.min(failures+1,failuresRequired);if(failures>=failuresRequired)incident=true;}}
  return true;
 }
 function snapshot(){
  const t=time(),age=t!==null&&last?t-last.observedAt:null;
  let state='UNKNOWN',reason='no_observation';
  if(t===null)reason='clock_fault';
  else if(last&&age>maxAgeMs){state='SIGNAL_LOST';reason='observation_expired';recoveries=0;failures=0;}
  else if(last){reason=last.reason;state=incident?'INCIDENT':last.status==='REACHABLE'?(recoveries>=recoveriesRequired?'REACHABLE':'VERIFYING'):last.status==='DEGRADED'?'DEGRADED':'SUSPECT';}
  return {schema:'atlas.resilient.watchdog.v1',scope:'PUBLIC_CORE_ONLY',execution:'disabled',canExecute:false,checkedAt:t,lastObservedAt:last?.observedAt??null,ageMs:age,state,reason,failures,recoveries,incidentOpen:incident};
 }
 return Object.freeze({observe,snapshot});
}
