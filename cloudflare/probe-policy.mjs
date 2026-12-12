// Offline advisory policy for the isolated technical probe; no actual quota enforcement.
const DAY=86400000, MIN_INTERVAL=60000, DAILY_LIMIT=120;
const states=['VERIFIED','UNAVAILABLE','FIXTURE_MISMATCH','UNKNOWN'];
const expected={name:'atlas-technical-probe',main:'worker.mjs',compatibility_date:'2025-04-01',workers_dev:false,preview_urls:false,d1_databases:[{binding:'DB',database_name:'atlas-technical-probe-db',database_id:'2364e9dd-06ca-4feb-8e5e-4a49d32cb19f'}]};
function canonical(value){if(Array.isArray(value))return value.map(canonical);if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])]));return value;}
export function auditConfig(config){try{return JSON.stringify(canonical(config))===JSON.stringify(canonical(expected))?'MATCH':'REVIEW_REQUIRED'}catch{return 'REVIEW_REQUIRED'}}
export function planProbe({now,day,count,lastAt,state}){
 if(!Number.isSafeInteger(now)||now<1||!Number.isSafeInteger(day)||day<0||day>Math.floor(now/DAY)||!Number.isSafeInteger(count)||count<0||!Number.isSafeInteger(lastAt)||lastAt<0||lastAt>now||!states.includes(state))throw Error('Invalid policy input');
 const today=Math.floor(now/DAY);
 if((count>0&&(lastAt===0||Math.floor(lastAt/DAY)!==day))||(count===0&&lastAt>0&&Math.floor(lastAt/DAY)===day))throw Error('Inconsistent counters');
 const used=day===today?count:0;
 const reason=state==='FIXTURE_MISMATCH'?'MANUAL_REVIEW':used>=DAILY_LIMIT?'DAILY_LIMIT':lastAt>0&&now-lastAt<MIN_INTERVAL?'COOLDOWN':'ELIGIBLE';
 return {eligible:reason==='ELIGIBLE',reason,used,remaining:Math.max(0,DAILY_LIMIT-used),day:today,enforced:false};
}
export function reportHealth({config,policy,storageState}){
 if(!states.includes(storageState)||!policy||typeof policy.eligible!=='boolean'||!['MANUAL_REVIEW','DAILY_LIMIT','COOLDOWN','ELIGIBLE'].includes(policy.reason)||policy.eligible!==(policy.reason==='ELIGIBLE')||policy.enforced!==false)throw Error('Invalid diagnostic report');
 const configuration=auditConfig(config);
 return {schema:'atlas.cloud.advisory.v1',scope:'technical-probe',configuration,storageState,advisory:configuration!=='MATCH'?'MANUAL_REVIEW':policy.reason,operationalReady:false,cloudValidated:false,quotaEnforced:false};
}
