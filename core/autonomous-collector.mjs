// Round 010: supervise the public research feed in one process. No trading.
import {createPublicResearchSession} from './autonomous-feed.mjs';
export function createCollector({clock=Date.now,session=createPublicResearchSession({clock}),schedule=setInterval,cancel=clearInterval,retryMs=60000,intervalMs=1000}={}){
 if(!Number.isSafeInteger(retryMs)||retryMs<1000||!Number.isSafeInteger(intervalMs)||intervalMs<100||intervalMs>retryMs)throw Error('Invalid intervals');
 let running=false,timer=null,startedAt=null,lastTime=0,retryAt=null,restarts=0,fault=null;
 function time(){const t=clock();if(!Number.isSafeInteger(t)||t<=0||t<lastTime)throw Error('clock_fault');lastTime=t;return t;}
 function halt(){running=false;retryAt=null;if(timer!==null){cancel(timer);timer=null;}try{session.stop();}catch{fault=fault??'stop_failed';}}
 function fail(why){fault=why;halt();}
 function poll(){
  if(!running)return;
  try{
   const t=time(),s=session.snapshot();if(s.fault){fail('feed_fault');return;}
   if(s.connectionPhase==='idle'){
    if(retryAt===null)retryAt=t+retryMs;
    else if(t>=retryAt){retryAt=null;restarts++;session.start();}
   }else retryAt=null;
  }catch{fail('collector_fault');}
 }
 function start(){
  if(running||fault)return false;
  try{startedAt=time();running=true;retryAt=null;if(session.start()===false)throw Error('Session start rejected');timer=schedule(poll,intervalMs);return true;}
  catch{fail('start_failed');return false;}
 }
 function stop(){halt();}
 function snapshot(){
  let t=null,s=null;
  try{t=time();if(running){s=session.snapshot();if(s.fault)fail('feed_fault');}}catch{fail('snapshot_fault');}
  return {schema:'atlas.autonomous.collector.v1',execution:'disabled',source:'public',
   state:fault?'FAULT':!running?'STOPPED':s?.feedReady?'COLLECTING':'WAITING_FEED',
   running,checkedAt:t,startedAt,retryAt,restarts,fault,
   feedReady:running&&!fault&&s?.feedReady===true,
   feed:running&&!fault?s:null};
 }
 return Object.freeze({start,stop,snapshot});
}
