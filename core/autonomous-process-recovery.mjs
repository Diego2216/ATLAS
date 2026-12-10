// Round 022: lifecycle supervisor for one explicitly launched public-only child.
export function createProcessRecovery({launch,schedule=setTimeout,cancel=clearTimeout,maxRestarts=3,baseDelayMs=2000,maxDelayMs=30000}={}){
 if([launch,schedule,cancel].some(x=>typeof x!=='function')||!Number.isInteger(maxRestarts)||maxRestarts<0||maxRestarts>10||!Number.isSafeInteger(baseDelayMs)||baseDelayMs<100||!Number.isSafeInteger(maxDelayMs)||maxDelayMs<baseDelayMs||maxDelayMs>300000)throw Error('Invalid supervisor configuration');
 let state='STOPPED',reason='not_started',child=null,timer=null,desired=false,restarts=0,epoch=0;
 function block(why){desired=false;state='BLOCKED';reason=why;if(timer!==null){cancel(timer);timer=null;}}
 function spawnChild(){
  if(!desired||child||timer!==null)return;
  let p;try{p=launch();if(typeof p?.once!=='function'||typeof p?.kill!=='function')throw Error('Invalid child');}catch{block('launch_failed');return;}
  child=p;state='RUNNING';reason='child_launched';
  p.once('error',()=>{if(child===p)block('child_error');});
  p.once('close',(code,signal)=>{
   if(child!==p)return;child=null;
   if(!desired){if(state==='STOPPING'){state='STOPPED';reason='manual_stop_confirmed';}return;}
   // Only a declared temporary failure or confirmed unexpected kill is retryable.
   if(code===0&&!signal){desired=false;state='STOPPED';reason='child_clean_exit';return;}
   if(!((code===75&&!signal)||(code===null&&signal==='SIGKILL'))){block('exit_requires_review');return;}
   if(restarts>=maxRestarts){block('restart_budget_exhausted');return;}
   state='BACKOFF';reason='retryable_exit';const token=++epoch;
   const delay=Math.min(maxDelayMs,baseDelayMs*2**restarts);
   try{timer=schedule(()=>{if(token!==epoch||!desired)return;timer=null;restarts++;spawnChild();},delay);}catch{block('schedule_failed');}
  });
 }
 function start(){if(state!=='STOPPED'||child||timer!==null)return false;desired=true;restarts=0;spawnChild();return state==='RUNNING';}
 function stop(){
  desired=false;epoch++;if(timer!==null){cancel(timer);timer=null;}
  if(child){if(state!=='BLOCKED'){state='STOPPING';reason='manual_stop_requested';}try{if(!child.kill('SIGTERM'))block('stop_unconfirmed');}catch{block('stop_unconfirmed');}}
  else if(state!=='BLOCKED'){state='STOPPED';reason='manual_stop_confirmed';}
 }
 function snapshot(){return {schema:'atlas.resilient.process-recovery.v1',scope:'PUBLIC_ONLY',execution:'disabled',canExecute:false,state,reason,restarts,childPresent:child!==null,retryPending:timer!==null};}
 return Object.freeze({start,stop,snapshot});
}
