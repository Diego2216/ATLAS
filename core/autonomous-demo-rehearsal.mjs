// Round 012: offline DEMO lifecycle rehearsal. Never connects to a broker or writes its journal.
export function createDemoRehearsal({clock=Date.now,readSession,readCollector,readControls}={}){
 if([clock,readSession,readCollector,readControls].some(x=>typeof x!=='function'))throw Error('Internal readers required');
 let run=null,seq=0,lastTime=0,fault=null,reason='not_started';
 function gate(){
  try{
   if(fault)return fault;
   const now=clock();
   if(!Number.isSafeInteger(now)||now<=0||now<lastTime){fault='clock_fault';return fault;}
   lastTime=now;
   const s=readSession(),f=readCollector(),c=readControls();
   if(!c||!Number.isSafeInteger(c.revision)||c.revision<0||c.emergency!==false)return 'emergency_or_invalid_controls';
   if(c.paused!==false)return 'paused';
   if(s?.schema!=='atlas.autonomous.session.v1'||s.execution!=='disabled'||s.state!=='CONSENT_VALID'||s.consentValid!==true||
      !Number.isSafeInteger(s.revision)||s.revision<0||!Number.isSafeInteger(s.consentExpiresAt)||s.consentExpiresAt<=now||
      !Number.isSafeInteger(s.sessionExpiresAt)||s.sessionExpiresAt<s.consentExpiresAt)return 'consent_missing';
   if(f?.schema!=='atlas.autonomous.collector.v1'||f.execution!=='disabled'||f.state!=='COLLECTING'||f.running!==true||
      f.feedReady!==true||!Number.isSafeInteger(f.checkedAt)||f.checkedAt>now||now-f.checkedAt>5000)return 'feed_not_ready';
   if(run?.active&&(run.sessionRevision!==s.revision||run.controlRevision!==c.revision))return 'context_changed';
   return {sessionRevision:s.revision,controlRevision:c.revision};
  }catch{fault='dependency_fault';return fault;}
 }
 function stop(why='manual_stop'){if(run?.active)run.active=false;reason=why;}
 function check(){const g=gate();if(typeof g==='string'&&run?.active)stop(g);return g;}
 function start(input){
  if(run?.active||input?.explicitSimulation!==true||!Number.isInteger(input.count)||input.count<1||input.count>5)return false;
  const g=gate();if(typeof g==='string'){reason=g;return false;}
  run={id:++seq,active:true,target:input.count,rows:[],...g};reason='fixture_running';return true;
 }
 function sample(outcome){
  if(!run?.active||typeof check()==='string')return false;
  if(!['win','loss','even'].includes(outcome))return false;
  run.rows.push({sequence:run.rows.length+1,outcome,source:'synthetic_fixture'});
  if(run.rows.length===run.target)stop('fixture_completed');
  return true;
 }
 function snapshot(){
  const g=check(),blocked=typeof g==='string';
  return {schema:'atlas.autonomous.rehearsal.v1',mode:'offline_fixture',execution:'disabled',
   state:run?.active?'SIMULATING':blocked?'BLOCKED':'IDLE',reason:blocked?g:reason,
   runId:run?.id??null,target:run?.target??0,completed:run?.rows.length??0,
   rows:run?.rows.map(x=>({...x}))??[],officialContracts:0};
 }
 return Object.freeze({start,sample,stop:()=>stop(),snapshot});
}
