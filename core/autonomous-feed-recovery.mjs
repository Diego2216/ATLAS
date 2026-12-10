// Round 021: read-only recovery assessment for public feed and internal DEMO consent.
// This is observation-driven; no broker client, credentials, orders or journal writes.
const MARKETS=Object.freeze(['R_100','R_75','R_50','R_25','R_10','RDBEAR','RDBULL']);
const stamp=x=>Number.isSafeInteger(x)&&x>0;
export function createFeedSessionRecovery({clock=Date.now,session}={}){
 if(typeof clock!=='function'||typeof session?.snapshot!=='function'||typeof session?.disconnect!=='function')throw Error('Internal session policy required');
 let generation=null,previousReady=false,lastTime=0,fault=null;
 function invalidate(){
  const s=session.snapshot();
  if(s?.state==='CONSENT_VALID'||s?.state==='CONSENT_REQUIRED')session.disconnect();
 }
 function observe(c){
  let now=null,ready=false,reason='feed_unverified',changed=false;
  try{
   now=clock();
   if(!stamp(now)||now<lastTime){fault='clock_fault';now=null;}
   else lastTime=now;
   const f=c?.feed;
   const verified=!fault&&c?.schema==='atlas.autonomous.collector.v1'&&c.source==='public'&&c.execution==='disabled'&&
    stamp(c.checkedAt)&&c.checkedAt<=now&&now-c.checkedAt<=5000&&f?.schema==='atlas.autonomous.research.v1'&&
    f.source==='public'&&f.execution==='disabled'&&Number.isSafeInteger(f.generation)&&f.generation>=0&&
    stamp(f.checkedAt)&&f.checkedAt<=c.checkedAt&&now-f.checkedAt<=5000;
   if(verified){
    changed=generation!==f.generation;
    if(generation!==null&&f.generation<generation)fault='generation_regressed';
    generation=f.generation;
    if(!fault&&c.state==='COLLECTING'&&c.running===true&&c.feedReady===true&&!c.fault&&f.feedReady===true&&f.connectionPhase==='live'&&!f.fault){
     const seen=new Set();
     const window=Array.isArray(f.markets)&&f.markets.length===MARKETS.length&&f.markets.every(m=>{
      if(!MARKETS.includes(m?.market)||seen.has(m.market))return false;seen.add(m.market);
      return Number.isSafeInteger(m.count)&&m.count>=2&&m.quality==='fresh'&&Number.isSafeInteger(m.age)&&m.age>=0&&m.age+now-f.checkedAt<=5000;
     });
     ready=window;reason=window?'public_window_confirmed':'window_rebuilding';
    }else reason='feed_not_ready';
   }
   if(changed||!ready||!previousReady)invalidate();
  }catch{fault=fault??'recovery_dependency_fault';try{invalidate();}catch{}}
  if(fault){ready=false;reason=fault;}
  previousReady=ready;
  return {schema:'atlas.resilient.feed-recovery.v1',scope:'public_only',execution:'disabled',canResume:false,
   checkedAt:now,generation,windowReady:ready,state:fault?'BLOCKED':ready?'PUBLIC_WINDOW_READY':'WAITING_WINDOW',reason};
 }
 return Object.freeze({observe});
}
