// Rounds 010/020: supervise public transport cycles, not financial execution.
import {createPublicResearchSession} from './autonomous-feed.mjs';
export function createCollector({clock=Date.now,session=createPublicResearchSession({clock}),schedule=setInterval,cancel=clearInterval,retryMs=60000,intervalMs=1000,maxRetryMs=900000,stableMs=180000}={}){
 if(![retryMs,intervalMs,maxRetryMs,stableMs].every(Number.isSafeInteger)||retryMs<1000||intervalMs<100||intervalMs>retryMs||maxRetryMs<retryMs||maxRetryMs>3600000||stableMs<1000||stableMs>3600000)throw Error('Invalid intervals');
 let running=false,timer=null,startedAt=null,lastTime=0,retryAt=null,restarts=0,fault=null,cycles=0,stableSince=null,lastGeneration=null,lastReadyAt=null,runEpoch=0;
 function time(){const t=clock();if(!Number.isSafeInteger(t)||t<=0||t<lastTime)throw Error('clock_fault');lastTime=t;return t;}
 function halt(){runEpoch++;running=false;retryAt=null;stableSince=null;lastGeneration=null;lastReadyAt=null;if(timer!==null){cancel(timer);timer=null;}try{session.stop();}catch{fault=fault??'stop_failed';}}
 function fail(why){fault=why;halt();}
 function poll(){
  if(!running)return;
  try{
   const t=time(),s=session.snapshot();if(s.fault){fail('feed_fault');return;}
   // Transport owns its short reconnect sequence. Only idle permits a new supervisor cycle.
   if(s.connectionPhase==='idle'){
    stableSince=null;lastGeneration=null;lastReadyAt=null;
    if(retryAt===null)retryAt=t+Math.min(maxRetryMs,retryMs*2**Math.min(cycles,30));
    else if(t>=retryAt){
     retryAt=null;
     if(session.start()===false){fail('restart_rejected');return;}
     restarts++;cycles=Math.min(cycles+1,30);
    }
   }else{
    retryAt=null;
    // Only observed current-generation ready feed can reset the long retry budget.
    if(s.connectionPhase==='live'&&s.feedReady===true&&Number.isSafeInteger(s.generation)&&s.generation>=0){
     if(stableSince===null||lastGeneration!==s.generation||lastReadyAt===null||t-lastReadyAt>2*intervalMs){stableSince=t;lastGeneration=s.generation;}
     else if(t-stableSince>=stableMs)cycles=0;
     lastReadyAt=t;
    }else{stableSince=null;lastGeneration=null;lastReadyAt=null;}
   }
  }catch{fail('collector_fault');}
 }
 function start(){
  if(running||fault)return false;
  try{startedAt=time();running=true;retryAt=null;cycles=0;stableSince=null;lastGeneration=null;lastReadyAt=null;if(session.start()===false)throw Error('Session start rejected');const epoch=++runEpoch;timer=schedule(()=>{if(epoch===runEpoch)poll();},intervalMs);return true;}
  catch{fail('start_failed');return false;}
 }
 function stop(){halt();}
 function snapshot(){
  let t=null,s=null;
  try{t=time();if(running){s=session.snapshot();if(s.fault)fail('feed_fault');}}catch{fail('snapshot_fault');}
  const ready=running&&!fault&&s?.feedReady===true&&s.connectionPhase==='live';
  return {schema:'atlas.autonomous.collector.v1',execution:'disabled',source:'public',
   state:fault?'FAULT':!running?'STOPPED':ready?'COLLECTING':'WAITING_FEED',
   running,checkedAt:t,startedAt,retryAt,restarts,fault,consecutiveRecoveryCycles:cycles,
   stableSince:running&&ready&&s.generation===lastGeneration&&lastReadyAt!==null&&t-lastReadyAt<=2*intervalMs?stableSince:null,
   feedReady:ready,feed:running&&!fault?s:null};
 }
 return Object.freeze({start,stop,snapshot});
}
