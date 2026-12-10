// Round 019: advisory diagnosis of internal runtime and external public Core.
// The sources are separate scopes. Findings are not proof of root cause or permission to repair.
import {deriveAtlasState} from './autonomous-state.mjs';
const stamp=x=>Number.isSafeInteger(x)&&x>0;
const count=x=>Number.isSafeInteger(x)&&x>=0;
const externalStates=['UNKNOWN','SIGNAL_LOST','VERIFYING','REACHABLE','DEGRADED','SUSPECT','INCIDENT'];
export function diagnoseAtlas({runtime,watchdog}={}, {now=Date.now()}={}){
 const state=deriveAtlasState(runtime,{now}),findings=[];
 const add=(scope,component,severity,evidence,hypothesis,action)=>findings.push({scope,component,severity,evidence,hypothesis,action});
 const internal='AUTONOMOUS_INTERNAL',external='PUBLIC_CORE_ONLY';
 const status=name=>state.services.find(s=>s.service===name)?.status??'UNKNOWN';
 if(status('runtime')==='FAULT')add(internal,'runtime','critical','runtime_snapshot_fault','storage_or_internal_dependency','inspect_private_runtime_logs');
 if(status('collector')==='FAULT')add(internal,'collector','critical','collector_fault','transport_storage_or_clock','inspect_collector_and_storage');
 if(status('runtime')==='UNKNOWN')add(internal,'runtime','warning','runtime_observation_unverified',null,'obtain_fresh_internal_snapshot');
 else{
  if(status('storage')==='UNKNOWN')add(internal,'storage','critical','storage_unverified','storage_read_or_runtime_failure','verify_storage_integrity_read_only');
  if(status('collector')==='WAITING')add(internal,'collector','warning','public_feed_not_ready','transport_or_market_data','inspect_public_feed');
  if(status('collector')==='STOPPED')add(internal,'collector','info','collection_stopped',null,'verify_operator_intent');
  if(status('collector')==='UNKNOWN')add(internal,'collector','warning','collector_unverified',null,'inspect_collector_snapshot');
  if(state.reason==='manual_emergency'||runtime?.controls?.emergency===true)add(internal,'guardian','critical','emergency_observed',null,'preserve_emergency');
  else if(state.reason==='manual_pause'||runtime?.controls?.paused===true)add(internal,'guardian','info','pause_observed',null,'preserve_pause');
  if(!count(runtime?.counts?.pending)||runtime.counts.pending>0)add(internal,'reconciliation','warning','pending_or_unknown',null,'review_pending_without_replay');
  if(status('session')!=='OBSERVED')add(internal,'session','info','session_not_confirmed',null,'verify_authorization_without_resuming');
 }
 const valid=stamp(now)&&watchdog?.schema==='atlas.resilient.watchdog.v1'&&watchdog.scope===external&&watchdog.execution==='disabled'&&watchdog.canExecute===false&&
  externalStates.includes(watchdog.state)&&stamp(watchdog.checkedAt)&&watchdog.checkedAt<=now&&now-watchdog.checkedAt<=30000&&
  typeof watchdog.incidentOpen==='boolean'&&(
   watchdog.state==='UNKNOWN'||watchdog.state==='SIGNAL_LOST'||
   (stamp(watchdog.lastObservedAt)&&watchdog.lastObservedAt<=watchdog.checkedAt&&now-watchdog.lastObservedAt<=180000));
 if(!valid)add(external,'watchdog','warning','external_observation_unverified',null,'obtain_fresh_external_snapshot');
 else if(watchdog.state==='INCIDENT'||watchdog.incidentOpen)add(external,'public_core','warning','external_incident_observed','network_http_or_core','inspect_public_endpoint_and_host');
 else if(watchdog.state==='SIGNAL_LOST'||watchdog.state==='UNKNOWN')add(external,'watchdog','warning','external_signal_unverified','observer_or_network','verify_observer_and_connectivity');
 else if(watchdog.state==='SUSPECT'||watchdog.state==='VERIFYING')add(external,'public_core','warning','external_confirmation_incomplete',null,'await_additional_observations');
 else if(watchdog.state==='DEGRADED')add(external,'public_core','warning','external_public_feed_unready','public_feed_or_transport','inspect_public_feed');
 return {schema:'atlas.resilient.diagnostic.v1',checkedAt:state.checkedAt,execution:'disabled',canExecute:false,automaticRepair:false,
  internalState:state.state,externalState:valid?watchdog.state:'UNKNOWN',findings};
}
