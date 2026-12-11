// Round 039: consultative recovery assessment only. No restart, external connection or order.
const schema='atlas.mobile.recovery.v1';
export function assessTechnicalRecovery({control,healthy,preview,closing,observedStopped}={},now=Date.now()){
 const base={schema,execution:'disabled',canRestart:false,canResume:false,checkedAt:null,state:'UNVERIFIED',reasons:[]};
 if(!Number.isSafeInteger(now)||now<=0)return {...base,reasons:['clock_unverified']};
 const reasons=[];
 const valid=control?.schema==='atlas.public.collector.control.v1'&&['PAUSED','EMERGENCY'].includes(control.state)&&Number.isSafeInteger(control.revision)&&control.revision>=0&&control.execution==='disabled'&&control.canCollect===false&&control.canResume===false&&typeof control.persisted==='boolean'&&typeof control.storageFault==='boolean'&&typeof control.stopConfirmed==='boolean';
 if(!valid)reasons.push('control_unverified');
 else{
  if(control.state==='EMERGENCY')reasons.push('emergency_latched');
  if(control.storageFault||!control.persisted)reasons.push('persistence_unverified');
  if(!control.stopConfirmed||observedStopped!==true)reasons.push('stop_unverified');
 }
 if(healthy!==true)reasons.push('core_unverified');
 if(preview!==false)reasons.push('durability_unverified');
 if(closing!==false)reasons.push('lifecycle_unverified');
 reasons.push('manual_homologation_required');
 return {...base,checkedAt:now,state:!valid?'UNVERIFIED':reasons.length===1?'REVIEW_REQUIRED':'BLOCKED',reasons};
}
