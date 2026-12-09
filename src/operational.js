'use strict';
(function(root){
const symbols=['R_100','R_75','R_50','R_25','R_10','RDBEAR','RDBULL'], contracts=['OVER','UNDER','DIFFER','MATCH'];
const validDigit=d=>Number.isInteger(d)&&d>=0&&d<=9;
const validCtx=c=>c&&c.source==='public'&&symbols.includes(c.market)&&contracts.includes(c.c)&&validDigit(c.b)&&typeof c.session==='string'&&c.session.length>0&&c.session.length<=128&&Number.isSafeInteger(c.generation)&&c.generation>=0&&!(c.c==='OVER'&&c.b===9)&&!(c.c==='UNDER'&&c.b===0);
const same=(a,b)=>validCtx(a)&&validCtx(b)&&['source','market','c','b','session','generation'].every(k=>a[k]===b[k]);
const match=(d,c,b)=>c==='OVER'?d>b:c==='UNDER'?d<b:c==='DIFFER'?d!==b:d===b;
function describe(digits,c,b){const a=Array.isArray(digits)?digits.slice(-100).filter(validDigit):[],n=a.length,valid=contracts.includes(c)&&validDigit(b);if(!valid)return{n,baseline:null,observed:null,loss:null,conditional:null,conditionalN:0,streak:0};
const baseline=Array.from({length:10},(_,d)=>d).filter(d=>match(d,c,b)).length/10;
const k=a.filter(d=>match(d,c,b)).length;let streak=0,conditionalN=0,conditionalWins=0;
for(let i=n-1;i>=0&&!match(a[i],c,b);i--)streak++;
if(n){const previous=a[n-1];for(let i=1;i<n;i++)if(a[i-1]===previous){conditionalN++;if(match(a[i],c,b))conditionalWins++}}
return{n,baseline,observed:n?k/n:null,loss:n?(n-k)/n:null,conditional:conditionalN>=20?conditionalWins/conditionalN:null,conditionalN,streak}}
function readiness({running,locked,age,n,pending,hidden,remaining,context}={}){if(locked)return 'Emergência acionada';if(!validCtx(context))return 'Contexto público inválido';if(hidden)return 'Aba oculta';if(!running)return 'Feed interrompido';if(!Number.isFinite(age)||age<0||age>15000)return 'Tick desatualizado';if(pending)return 'Amostra manual pendente';if(!Number.isInteger(remaining)||remaining<=0)return 'Limite de amostras atingido';if(!Number.isInteger(n)||n<100)return 'Aguardando 100 ticks';return null}
class Research{
 constructor(){this.active=false;this.context=null;this.rows=[];this.events=[];this.reason='Não iniciado';this.target=0;this.lastEpoch=null;this.lastAt=null;this.runId=0;this.startedAt=null;this.baseline=null}
 log(type,reason,at){this.events.push({type,reason,at,runId:this.runId});if(this.events.length>300)this.events.shift()}
 start({context,limit,now,epoch,readiness:why}){if(this.active||why||!validCtx(context)||!Number.isInteger(limit)||limit<1||limit>50||!Number.isSafeInteger(now)||now<=0||!Number.isSafeInteger(epoch)||epoch<=0||this.rows.length>=1000)return false;
 this.runId++;this.active=true;this.context={...context};this.target=Math.min(limit,1000-this.rows.length);this.runCount=0;this.lastEpoch=epoch;this.lastAt=now;this.startedAt=now;this.baseline=describe([],context.c,context.b).baseline;this.reason='Coleta virtual ativa';this.log('start','Contexto fixado',now);return true}
 stop(reason,now=Date.now()){if(!this.active)return;this.active=false;this.reason=reason;this.log('stop',reason,now)}
 check(ctx,why,now=Date.now()){if(!this.active)return;if(!same(this.context,ctx))this.stop('Contexto alterado',now);else if(why)this.stop(why,now);else if(now-this.lastAt>15000)this.stop('Intervalo de feed',now)}
 receive({context,symbol,d,epoch,at,why}){if(!this.active)return null;this.check(context,why,at);if(!this.active||symbol!==this.context.market)return null;
 if(!validDigit(d)||!Number.isSafeInteger(epoch)||!Number.isSafeInteger(at)||epoch<=this.lastEpoch||at<this.lastAt){this.stop('Tick inválido ou duplicado',at);return null}
 if(epoch-this.lastEpoch>3||at-this.lastAt>15000||Math.abs(at-this.lastAt-(epoch-this.lastEpoch)*1000)>5000){this.stop('Lacuna ou atraso de ticks',at);return null}
 const row={runId:this.runId,...this.context,epoch,at,d,win:match(d,this.context.c,this.context.b),baseline:this.baseline};this.rows.push(row);this.runCount++;this.lastEpoch=epoch;this.lastAt=at;
 if(this.runCount>=this.target)this.stop('Coleta concluída',at);return row}
 snapshot(){return{active:this.active,context:this.context?{...this.context}:null,reason:this.reason,target:this.target,runCount:this.runCount??0,runId:this.runId,rows:this.rows.map(r=>({...r})),events:this.events.map(e=>({...e}))}}
}
root.AtlasOperational=Object.freeze({describe,readiness,Research,match});
})(globalThis);
