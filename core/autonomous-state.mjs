// Round 017: global read-only status projection. Public-only runtime cannot claim active DEMO.
import {inspectRuntime} from './autonomous-monitor.mjs';
export function deriveAtlasState(input,{now=Date.now()}={}){
 const report=inspectRuntime(input,{now});
 const services=report.services,find=name=>services.find(r=>r.service===name)?.status??'UNKNOWN';
 const observed=find('runtime')==='OBSERVED',c=input?.controls,n=input?.counts;
 const validControls=typeof c?.paused==='boolean'&&typeof c?.emergency==='boolean'&&Number.isSafeInteger(c?.revision)&&c.revision>=0;
 const pending=Number.isSafeInteger(n?.pending)&&n.pending>=0?n.pending:null;
 let state='INOPERAVEL',reason='observation_unverified';
 if(find('runtime')==='FAULT'||find('collector')==='FAULT'){reason='essential_service_fault';}
 else if(!observed){reason='observation_unverified';}
 else if(!validControls){state='BLOQUEADO';reason='controls_unverified';}
 else if(c.emergency){state='BLOQUEADO';reason='manual_emergency';}
 else if(pending===null||pending>0){state='BLOQUEADO';reason='pending_or_unknown';}
 else if(c.paused){state='PAUSADO';reason='manual_pause';}
 else if(find('storage')!=='OBSERVED'||find('collector')==='UNKNOWN'){reason='essential_service_unverified';}
 else if(find('collector')==='STOPPED'){reason='collector_stopped';}
 else if(find('collector')==='WAITING'&&input.collector?.feed?.connectionPhase==='retry'){state='RECUPERANDO';reason='public_transport_retry';}
 else if(find('collector')==='WAITING'){reason='public_feed_waiting';}
 else if(find('collector')==='READY'){state='BLOQUEADO';reason='demo_execution_disabled';}
 return {schema:'atlas.resilient.state.v1',checkedAt:report.checkedAt,state,reason,execution:'disabled',
 publicFeedReady:observed&&find('collector')==='READY',syncState:'UNKNOWN',contingencyState:'UNKNOWN',
 canExecute:false,services};
}
