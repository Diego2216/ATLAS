// Explicit service versus collection status. No activation or financial authorization.
export function technicalServiceState({healthy,closing,control,observedStopped}={}){
 const base={serviceState:'UNVERIFIED',collectorState:'UNVERIFIED',operationalReady:false,execution:'disabled'};
 if(typeof healthy!=='boolean'||typeof closing!=='boolean')return base;
 const serviceState=closing?'STOPPING':healthy?'RESPONDING':'FAULT';
 const valid=control?.schema==='atlas.public.collector.control.v1'&&['PAUSED','EMERGENCY'].includes(control.state)&&control.execution==='disabled'&&control.canCollect===false&&control.canResume===false&&typeof control.stopConfirmed==='boolean'&&typeof control.storageFault==='boolean';
 if(!valid)return {...base,serviceState};
 const collectorState=control.state==='EMERGENCY'||control.storageFault?'EMERGENCY':control.stopConfirmed&&observedStopped===true?'PAUSED':'STOP_UNCONFIRMED';
 return {...base,serviceState,collectorState};
}
