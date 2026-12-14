// Separate candidate entrypoint. Active Wrangler configuration must not point here yet.
import worker from './worker.mjs';
import {handleTechnicalSchedule} from './runtime-probe-candidate.mjs';
const DAY=86400000;
const blocked=state=>({state,cloudValidated:false,execution:'disabled'});
function trialStart(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const at=Date.parse(value+'T00:00:00.000Z');
 return Number.isSafeInteger(at)&&at>0&&new Date(at).toISOString().slice(0,10)===value?at:null;
}
export default Object.freeze({
 fetch:worker.fetch,
 async scheduled(event,env){
  if(env?.TECHNICAL_SCHEDULE_ENABLED!=='true')return blocked('DISABLED');
  const start=trialStart(env.TECHNICAL_TRIAL_UTC_DAY),now=Date.now(),slot=event?.scheduledTime;
  if(start===null)return blocked('TRIAL_NOT_CONFIGURED');
  if(!Number.isSafeInteger(now)||!Number.isSafeInteger(slot)||now<start||now>=start+DAY||slot<start||slot>=start+DAY)return blocked('OUTSIDE_TRIAL');
  return handleTechnicalSchedule(event,env,now);
 }
});
