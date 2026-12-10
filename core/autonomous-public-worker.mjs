// Rodada 024: processo público independente, sem negociação ou dependência do painel.
import {deriveAtlasState} from './autonomous-state.mjs';
const labels={INOPERAVEL:'Inoperável',BLOQUEADO:'Bloqueado',PAUSADO:'Pausado',RECUPERANDO:'Recuperando'};
export function publicWorkerStatus(snapshot,{now=Date.now()}={}){
 const s=deriveAtlasState(snapshot,{now});
 return {estado:labels[s.state]??'Não confirmado',coleta:s.publicFeedReady?'Disponível':'Não confirmada',
  execucaoFinanceira:'Desabilitada',sincronizacao:'Não confirmada',contingencia:'Não confirmada',verificadoEm:s.checkedAt};
}
export function createPublicWorker({openRuntime,lock,clock=Date.now,schedule=setInterval,cancel=clearInterval,emit=()=>{}}={}){
 if([openRuntime,clock,schedule,cancel,emit,lock?.acquire,lock?.release].some(x=>typeof x!=='function'))throw Error('Dependências internas obrigatórias');
 let runtime=null,timer=null,held=false,state='Parado',fault=false;
 function shutdown(){
  if(timer!==null){cancel(timer);timer=null;}
  if(runtime){try{runtime.close();runtime=null;}catch{fault=true;state='Falha no encerramento';return false;}}
  if(held){try{if(!lock.release())throw Error('Falha de liberação');held=false;}catch{fault=true;state='Bloqueio não liberado';return false;}}
  if(!fault)state='Parado';return true;
 }
 function poll(){if(!runtime||fault)return;try{const s=runtime.snapshot();emit(publicWorkerStatus(s,{now:clock()}));if(s.fault||s.collector?.fault||s.collector?.state==='FAULT')throw Error('Falha da coleta');}catch{fault=true;state='Falha na coleta';shutdown();try{emit({estado:state,execucaoFinanceira:'Desabilitada'});}catch{}}}
 function start(){
  if(state!=='Parado'||fault)return false;
  try{if(!lock.acquire()){fault=true;state='Armazenamento ocupado';return false;}held=true;runtime=openRuntime();if(runtime.start()!==true)throw Error('Inicialização recusada');state='Coleta iniciada';timer=schedule(poll,1000);poll();return !fault;}
  catch{fault=true;state='Falha na inicialização';shutdown();return false;}
 }
 return Object.freeze({start,stop:shutdown,snapshot:()=>({estado:state,falha:fault,execucaoFinanceira:'Desabilitada',bloqueioLocal:held})});
}
