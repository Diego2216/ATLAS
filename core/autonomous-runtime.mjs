// Round 015: public-only integrated runtime. No trading client, credential or private session.
import {openAutonomousStorage} from './autonomous-storage.mjs';
import {createPublicResearchSession} from './autonomous-feed.mjs';
import {createCollector} from './autonomous-collector.mjs';
import {createDemoSessionPolicy} from './autonomous-session.mjs';
import {assessSafety} from './autonomous-guardian.mjs';
import {createFeedSessionRecovery} from './autonomous-feed-recovery.mjs';
import {reviewPending} from './autonomous-reconciliation.mjs';
export function openAutonomousRuntime(dir,{clock=Date.now,schedule=setInterval,cancel=clearInterval}={}){
 const storage=openAutonomousStorage(dir,{clock});
 let closed=false;
 const session=createDemoSessionPolicy({clock});
 const recovery=createFeedSessionRecovery({clock,session});
 const feed=createPublicResearchSession({clock,onAcceptedTick:t=>storage.recordTick(t)});
 const collector=createCollector({clock,session:feed,schedule,cancel});
 const check=()=>{if(closed)throw Error('Runtime closed');};
 function snapshot(){
  check();const collected=collector.snapshot();
  try{
   const recoveryState=recovery.observe(collected);
   const controls=storage.controls(),counts=storage.counts(),policy=session.snapshot();
   const guardian=assessSafety({controls,counts,session:policy,collector:collected,now:clock()});
   const review=reviewPending(storage.pendingRecords(),[]);
   return {schema:'atlas.autonomous.runtime.v1',execution:'disabled',mode:'public_only',collector:collected,
    controls,counts,session:policy,guardian,recovery:recoveryState,reconciliation:{reviewed:review.pending,coverageVerified:false,canResume:false}};
  }catch{
   collector.stop();session.disconnect();
   return {schema:'atlas.autonomous.runtime.v1',execution:'disabled',mode:'public_only',collector:collector.snapshot(),
    fault:'runtime_snapshot_fault',guardian:{state:'BLOCKED',canExecute:false}};
  }
 }
 function close(){if(!closed){collector.stop();session.disconnect();storage.close();closed=true;}}
 return Object.freeze({start(){check();const started=collector.start();if(started)session.disconnect();return started;},stop(){check();collector.stop();session.disconnect();},snapshot,close});
}
