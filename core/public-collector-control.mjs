// Round 038: stop-only safety latch for public-data collection. No trading or resume API.
const schema='atlas.public.collector.control.v1';
const valid=x=>x?.schema===schema&&['PAUSED','EMERGENCY'].includes(x.state)&&Number.isSafeInteger(x.revision)&&x.revision>=0;
export function createCollectorStopControl({load,save,stop}){
 let state='PAUSED',revision=0,persisted=false,stopConfirmed=false,storageFault=false;
 try{const previous=load();if(previous!==null){if(!valid(previous))throw Error('invalid control');state=previous.state;revision=previous.revision;persisted=true}}catch{state='EMERGENCY';storageFault=true}
 const snapshot=()=>({schema,state,revision,persisted,stopConfirmed,storageFault,canCollect:false,canResume:false,execution:'disabled'});
 function request(action){
  if(!['pause','emergency'].includes(action))throw Error('invalid stop action');
  if(action==='emergency'||storageFault)state='EMERGENCY';
  if(revision>=Number.MAX_SAFE_INTEGER){state='EMERGENCY';storageFault=true;persisted=false}
  else {
   revision++;persisted=false;
   try{save({schema,state,revision});persisted=true;storageFault=false}catch{storageFault=true;state='EMERGENCY'}
  }
  try{stopConfirmed=stop()===true}catch{stopConfirmed=false}
  return snapshot();
 }
 function confirmStopped(){try{stopConfirmed=stop()===true}catch{stopConfirmed=false}return snapshot()}
 return Object.freeze({snapshot,request,confirmStopped,canCollect:()=>false});
}
