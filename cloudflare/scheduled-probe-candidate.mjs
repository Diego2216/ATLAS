// Offline candidate for isolated technical health checks. Not wired to a Worker or cron.
export const CRON='*/15 * * * *';
const INTERVAL=900000, MAX_LAG=300000;
const report=(slot,state)=>({schema:'atlas.cloud.scheduled-fixture.v1',scope:'technical-probe',slot,state,execution:'disabled',operationalReady:false,cloudValidated:false});
export async function simulateScheduledProbe({cron,scheduledTime,now,readFixture}={}){
 if(cron!==CRON||!Number.isSafeInteger(scheduledTime)||scheduledTime<=0||scheduledTime%INTERVAL!==0||!Number.isSafeInteger(now)||now<scheduledTime||now-scheduledTime>MAX_LAG||typeof readFixture!=='function')throw Error('Invalid technical schedule');
 try{
  const row=await readFixture('fixture-001');
  const valid=row!==null&&typeof row==='object'&&Object.getPrototypeOf(row)===Object.prototype&&Reflect.ownKeys(row).length===3&&['probeId','observedAt','state'].every(k=>Object.hasOwn(row,k)&&Object.hasOwn(Object.getOwnPropertyDescriptor(row,k),'value'));
  return report(scheduledTime,valid&&row.probeId==='fixture-001'&&row.observedAt===1797092160000&&row.state==='RESPONDING'?'VERIFIED':'FIXTURE_MISMATCH');
 }catch{return report(scheduledTime,'UNAVAILABLE')}
}
export function summarizeScheduledFixtures(reports,day){
 if(!Number.isSafeInteger(day)||day<0||day>Math.floor(Number.MAX_SAFE_INTEGER/86400000)||!Array.isArray(reports)||reports.length>96)throw Error('Invalid technical report window');
 const counts={VERIFIED:0,FIXTURE_MISMATCH:0,UNAVAILABLE:0},slots=new Set();
 for(const r of reports){
  if(!r||Object.getPrototypeOf(r)!==Object.prototype||Reflect.ownKeys(r).length!==7||!['schema','scope','slot','state','execution','operationalReady','cloudValidated'].every(k=>Object.hasOwn(r,k)&&Object.hasOwn(Object.getOwnPropertyDescriptor(r,k),'value'))||r.schema!=='atlas.cloud.scheduled-fixture.v1'||r.scope!=='technical-probe'||r.execution!=='disabled'||r.operationalReady!==false||r.cloudValidated!==false||!Number.isSafeInteger(r.slot)||r.slot<=0||r.slot%INTERVAL!==0||Math.floor(r.slot/86400000)!==day||!Object.hasOwn(counts,r.state)||slots.has(r.slot))throw Error('Invalid technical report');
  slots.add(r.slot);counts[r.state]++;
 }
 return {schema:'atlas.cloud.schedule-summary.v1',source:'synthetic-fixtures',day,expected:96,observed:slots.size,missing:96-slots.size,counts,continuousAvailabilityVerified:false,quotaEnforced:false};
}
