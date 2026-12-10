// Round 016: read-only monitor of internal runtime observations. No recovery actions.
const stamp=x=>Number.isSafeInteger(x)&&x>0;
const count=x=>Number.isSafeInteger(x)&&x>=0;
const row=(service,status,reason)=>({service,status,reason});
export function inspectRuntime(input,{now=Date.now(),maxAgeMs=5000}={}){
 const services=[];
 const result=()=>({schema:'atlas.resilient.monitor.v1',checkedAt:stamp(now)?now:null,execution:'disabled',services});
 const unknown=why=>{for(const s of ['runtime','collector','storage','session','guardian','reconciliation'])services.push(row(s,'UNKNOWN',why));return result();};
 if(!stamp(now)||!Number.isSafeInteger(maxAgeMs)||maxAgeMs<1||maxAgeMs>60000)return unknown('invalid_monitor_clock_or_window');
 if(input?.schema!=='atlas.autonomous.runtime.v1'||input.mode!=='public_only'||input.execution!=='disabled')return unknown('invalid_runtime_snapshot');
 const c=input.collector;
 if(c?.schema!=='atlas.autonomous.collector.v1'||c.execution!=='disabled'||!stamp(c.checkedAt)||c.checkedAt>now||now-c.checkedAt>maxAgeMs)return unknown('unverified_observation_time');
 services.push(row('runtime',input.fault?'FAULT':'OBSERVED',input.fault?'runtime_snapshot_fault':'snapshot_received'));
 if(c.fault||c.state==='FAULT')services.push(row('collector','FAULT','collector_fault'));
 else if(c.state==='STOPPED'&&c.running===false&&c.feedReady===false)services.push(row('collector','STOPPED','collection_stopped'));
 else if(c.state==='COLLECTING'&&c.running===true&&c.feedReady===true)services.push(row('collector','READY','public_feed_ready_at_observation'));
 else if(c.state==='WAITING_FEED'&&c.running===true&&c.feedReady===false)services.push(row('collector','WAITING','public_feed_not_ready'));
 else services.push(row('collector','UNKNOWN','inconsistent_collector'));
 const n=input.counts;
 services.push(input.fault?row('storage','UNKNOWN','runtime_fault'):count(n?.ticks)&&count(n?.pending)&&count(n?.settled)?row('storage','OBSERVED','journal_counts_read'):row('storage','UNKNOWN','counts_unverified'));
 const s=input.session;
 if(s?.schema!=='atlas.autonomous.session.v1'||s.execution!=='disabled'||!stamp(s.checkedAt)||s.checkedAt>now||now-s.checkedAt>maxAgeMs)services.push(row('session','UNKNOWN','session_unverified'));
 else if(s.state==='BLOCKED')services.push(row('session','BLOCKED','session_policy_blocked'));
 else if(s.state==='UNBOUND'||s.state==='CONSENT_REQUIRED')services.push(row('session','WAITING','consent_not_available'));
 else if(s.state==='CONSENT_VALID'&&s.consentValid===true&&stamp(s.consentExpiresAt)&&s.consentExpiresAt>now&&stamp(s.sessionExpiresAt)&&s.sessionExpiresAt>=s.consentExpiresAt)services.push(row('session','OBSERVED','internal_consent_current'));
 else services.push(row('session','UNKNOWN','consent_unverified'));
 const g=input.guardian;
 services.push(g?.canExecute===false&&g.state==='BLOCKED'?row('guardian','BLOCKED','safety_block_active'):g?.canExecute===false&&g.state==='REVIEW_READY'?row('guardian','OBSERVED','review_only'):row('guardian','UNKNOWN','guardian_unverified'));
 const r=input.reconciliation;
 services.push(count(n?.pending)&&count(r?.reviewed)&&r.reviewed<=n.pending&&r.canResume===false&&r.coverageVerified===false?row('reconciliation','WAITING',n.pending?'pending_review':'official_coverage_unverified'):row('reconciliation','UNKNOWN','review_unverified'));
 return result();
}
