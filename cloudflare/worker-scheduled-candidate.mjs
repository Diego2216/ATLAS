// Separate candidate entrypoint. Active Wrangler configuration must not point here yet.
import worker from './worker.mjs';
import {handleTechnicalSchedule} from './runtime-probe-candidate.mjs';
export default Object.freeze({
 fetch:worker.fetch,
 async scheduled(event,env){
  if(env?.TECHNICAL_SCHEDULE_ENABLED!=='true')return {state:'DISABLED',cloudValidated:false,execution:'disabled'};
  return handleTechnicalSchedule(event,env);
 }
});
