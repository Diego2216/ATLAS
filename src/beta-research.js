'use strict';
(function(root){
const prefix='atlas.beta.research.v2.';
function discontinuity(previousEpoch,previousAt,epoch,at){
 if(!Number.isSafeInteger(epoch)||!Number.isFinite(at))return 'Tick inválido';
 if(previousEpoch==null||previousAt==null)return null;
 const seconds=epoch-previousEpoch,elapsed=at-previousAt;
 if(seconds<=0||elapsed<0)return 'Sequência de ticks inválida';
 if(seconds>3)return 'Lacuna no horário de origem dos ticks';
 if(elapsed>15000||Math.abs(elapsed-seconds*1000)>5000)return 'Intervalo ou atraso de recepção incompatível';
 return null;
}
function createArchive(storage){let signature=null;return{
 save(session,payload){const key=prefix+session;try{const serialized=JSON.stringify(payload);if(signature===serialized)return true;storage.setItem(key,serialized);signature=serialized;return true}catch{return false}},
 list(){const out=[];try{for(let i=0;i<storage.length;i++){const k=storage.key(i);if(!k?.startsWith(prefix))continue;try{const a=JSON.parse(storage.getItem(k));if(a?.schema==='atlas.operational.research.v1'&&typeof a.session==='string'&&Array.isArray(a.rows))out.push(a)}catch{}}}catch{}return out.sort((a,b)=>(b.savedAt??0)-(a.savedAt??0))},
 read(session){try{const a=JSON.parse(storage.getItem(prefix+session));return a?.schema==='atlas.operational.research.v1'&&a.session===session?a:null}catch{return null}}
}}
root.AtlasBetaResearch=Object.freeze({discontinuity,createArchive});
})(globalThis);