// Rodada 027: avaliação de contingência somente para revisão; nunca promove uma cópia.
import {verifyContingencySnapshot} from './autonomous-contingency.mjs';
const stamp=x=>Number.isSafeInteger(x)&&x>0;
const count=x=>Number.isSafeInteger(x)&&x>=0;
export function assessFailover({primary,copy,now=Date.now(),maxCopyAgeMs=300000}={}){
 const reasons=[];
 const clockOk=stamp(now)&&Number.isSafeInteger(maxCopyAgeMs)&&maxCopyAgeMs>=1000&&maxCopyAgeMs<=3600000;
 if(!clockOk)reasons.push('Relógio ou limite de idade inválido');
 const c=primary?.collector,p=primary?.controls,n=primary?.counts,s=copy?.summary;
 const stopped=clockOk&&primary?.schema==='atlas.autonomous.runtime.v1'&&primary.mode==='public_only'&&primary.execution==='disabled'&&!primary.fault&&
  c?.schema==='atlas.autonomous.collector.v1'&&c.execution==='disabled'&&c.source==='public'&&c.state==='STOPPED'&&c.running===false&&c.feedReady===false&&!c.fault&&stamp(c.checkedAt)&&c.checkedAt<=now&&now-c.checkedAt<=5000;
 if(!stopped)reasons.push('Parada do coletor principal não confirmada por observação recente');
 const copyOk=clockOk&&copy?.schema==='atlas.contingency.snapshot.v1'&&copy.state==='VERIFIED_COPY'&&copy.execution==='disabled'&&copy.canPromote===false&&copy.canResume===false&&stamp(copy.createdAt)&&copy.createdAt<=now&&now-copy.createdAt<=maxCopyAgeMs;
 if(!copyOk)reasons.push('Cópia secundária ausente, inválida ou desatualizada');
 const controlsOk=p?.paused===true&&p.emergency===false&&count(p.revision)&&s?.paused===true&&s.emergency===false&&s.revision===p.revision;
 if(!controlsOk)reasons.push('Pausa, emergência ou revisão dos controles incompatíveis');
 if(n?.pending!==0||s?.pending!==0)reasons.push('Pendências existentes ou não confirmadas');
 if(!count(n?.ticks)||!count(n?.settled)||s?.ticks!==n.ticks||s?.settled!==n.settled)reasons.push('Contagens do armazenamento incompatíveis');
 return {schema:'atlas.resilient.failover-review.v1',checkedAt:stamp(now)?now:null,
  estado:reasons.length?'Bloqueado para revisão':'Cópia candidata à revisão manual',motivos:reasons,
  exclusividadeDistribuida:'Não comprovada',continuidadeDosRegistros:'Não comprovada',
  execucaoFinanceira:'Desabilitada',canPromote:false,canResume:false,automaticTransfer:false};
}
// Revalida o arquivo no momento da avaliação; não recebe autorização de promoção.
export function inspectFailoverCandidate({primary,secondaryDir,clock=Date.now,maxCopyAgeMs=300000}={}){
 let copy=null,now=null;try{copy=verifyContingencySnapshot(secondaryDir);}catch{}
 try{now=clock();}catch{}
 return assessFailover({primary,copy,now,maxCopyAgeMs});
}
