'use strict';
(function(root){
const symbols=Object.freeze(['R_100','R_75','R_50','R_25','R_10','RDBEAR','RDBULL']);
const windows=[10,25,50,100,300], digit=d=>Number.isInteger(d)&&d>=0&&d<=9;
const num=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max?v:null;
const enumValue=(v,values)=>values.includes(v)?v:null;
const symbol=v=>symbols.includes(v)?v:null;
const bool=v=>typeof v==='boolean'?v:null;
function distribution(digits,n){const a=Array.isArray(digits)?digits.slice(-n).filter(digit):[];const counts=Array(10).fill(0);for(const d of a)counts[d]++;return{n:a.length,counts,percent:counts.map(c=>a.length?100*c/a.length:null)}}
function normalizeObservation(raw,now=Date.now()){
 if(!raw||raw.schema!=='atlas.bear.observation.v1'||raw.source!=='bear-manual'||!Number.isSafeInteger(raw.at)||raw.at<=0||raw.at>now||typeof raw.session!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(raw.session))throw Error('Observação inválida, fonte ou horário incompatível');
 const focus=symbol(raw.focus), rows=Array.isArray(raw.markets)?raw.markets:[], duplicates=new Set(), seen=new Set();
 for(const r of rows){if(r&&symbol(r.symbol)){if(seen.has(r.symbol))duplicates.add(r.symbol);seen.add(r.symbol)}}
 const markets=symbols.map(s=>{const r=duplicates.has(s)?null:rows.find(x=>x?.symbol===s);return{symbol:s,score:num(r?.score,0,100),rank:Number.isInteger(r?.rank)?num(r.rank,1,7):null,classification:enumValue(r?.classification,['COMPRA','NEUTRO','EVITAR']),quality:duplicates.has(s)||r?.quality==='conflito'?'conflito':r&&(num(r.score,0,100)!==null||(Number.isInteger(r.rank)&&num(r.rank,1,7)!==null)||enumValue(r.classification,['COMPRA','NEUTRO','EVITAR'])!==null)?'informado pelo operador':'desconhecido'}});
 const rankCounts=new Map();for(const r of markets)if(r.rank!==null)rankCounts.set(r.rank,(rankCounts.get(r.rank)||0)+1);
 for(const r of markets)if(r.rank!==null&&rankCounts.get(r.rank)>1){r.rank=null;r.quality='conflito'}
 const context={contract:enumValue(raw.context?.contract,['OVER','UNDER','DIFFER','MATCH','COMBO']),barrier:digit(raw.context?.barrier)?raw.context.barrier:null,mode:enumValue(raw.context?.mode,['MANUAL','AUTO']),multi:bool(raw.context?.multi),paper:bool(raw.context?.paper),gate:enumValue(raw.context?.gate,['LIBERADO','BLOQUEADO'])};
 const focusIndicators={};for(const k of ['pressure','pattern','virtualLoss','sync'])focusIndicators[k]=focus?num(raw.focusIndicators?.[k],0,100):null;
 return{schema:raw.schema,source:raw.source,session:raw.session,at:raw.at,focus,context,markets,focusIndicators,quality:'transcrição manual; não verificada por DOM'};
}
function overview({series={},quality=[],source='public',selected=null,running=false,locked=false,catalog=[],now=Date.now(),observation=null}={}){
 const freshObs=observation&&now>=observation.at&&now-observation.at<=15000?observation:null;
 return symbols.map(s=>{const a=Array.isArray(series[s])?series[s].filter(digit):[],q=quality.find(x=>x.symbol===s),age=typeof q?.age==='number'?q.age:null,b=freshObs?.markets.find(x=>x.symbol===s),fresh=running&&!locked&&age!==null&&age<=15000&&a.length>0;
 return{symbol:s,source,selected:s===selected,bearFocus:freshObs?.focus==null?null:s===freshObs.focus,score:b?.score??null,rank:b?.rank??null,classification:b?.classification??null,bearQuality:b?.quality??'desconhecido',gate:freshObs?.focus===s?freshObs.context.gate:null,indicators:freshObs?.focus===s?{...freshObs.focusIndicators}:null,quote:source==='public'&&fresh?q?.quote??null:null,lastDigit:fresh?a.at(-1):null,lastAt:q?.last??null,age,status:locked?'interrompido':!running?'pausado':fresh?'recente':age!==null?'desatualizado':source==='public'&&catalog.length&&!catalog.includes(s)?'não listado':'aguardando',quality:fresh?'tick recebido; continuidade não comprovada':'sem tick atual',distributions:Object.fromEntries(windows.map(n=>[n,distribution(fresh?a:[],n)]))};});
}
function createJournal(limit=1000){let entries=[],lastKey=null,seq=0;return{append(type,payload,at=Date.now()){entries.push({seq:++seq,at,type,payload:JSON.parse(JSON.stringify(payload))});if(entries.length>limit)entries.shift()},context(ctx,at=Date.now()){const key=JSON.stringify(ctx);if(key!==lastKey){lastKey=key;this.append('context',ctx,at)}},list(){return JSON.parse(JSON.stringify(entries))}}}
function observations(raw,now=Date.now()){const list=Array.isArray(raw)?raw:raw?.observations??[raw];if(!Array.isArray(list)||list.length>2000)throw Error('Limite de 2.000 observações');const seen=new Map();for(const item of list){const o=normalizeObservation(item,now),key=o.session+'|'+o.at;if(seen.has(key)&&JSON.stringify(seen.get(key))!==JSON.stringify(o))throw Error('Observações conflitantes no mesmo instante');seen.set(key,o)}return [...seen.values()].sort((a,b)=>a.at-b.at)}
function summarize(list){const groups=new Map();for(const o of list){const key=o.session+'|'+(o.focus??'?')+'|'+(o.context.contract??'?')+'|'+(o.context.barrier??'?');if(!groups.has(key))groups.set(key,{key,n:0,blocked:0,allowed:0,unknown:0});const g=groups.get(key);g.n++;g[o.context.gate==='BLOQUEADO'?'blocked':o.context.gate==='LIBERADO'?'allowed':'unknown']++}return [...groups.values()]}
function changes(list){const prev=new Map(),out=[];for(const o of [...list].sort((a,b)=>a.at-b.at)){const p=prev.get(o.session);if(p){const compare=(field,from,to,market=null)=>{if(from!==to)out.push({session:o.session,at:o.at,field,market,from,to})};compare('focus',p.focus,o.focus);for(const k of Object.keys(o.context))compare(k,p.context[k],o.context[k]);for(const m of o.markets){const old=p.markets.find(x=>x.symbol===m.symbol);for(const k of ['score','rank','classification','quality'])compare(k,old?.[k]??null,m[k],m.symbol)}if(p.focus===o.focus&&o.focus)for(const k of Object.keys(o.focusIndicators))compare(k,p.focusIndicators[k],o.focusIndicators[k],o.focus)}prev.set(o.session,o)}return out}
root.AtlasMultiMarket=Object.freeze({symbols,windows,distribution,normalizeObservation,overview,createJournal,observations,summarize,changes});
})(globalThis);
