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
function validSession(s){return typeof s==='string'&&s.length>0&&s.length<=128&&/^[A-Za-z0-9_-]+$/.test(s)}
function validArchive(a,s){return validSession(s)&&a?.schema==='atlas.operational.research.v1'&&a.session===s&&Array.isArray(a.rows)&&a.rows.length<=1000&&Number.isSafeInteger(a.savedAt)&&a.savedAt>0&&a.savedAt<=4102444800000&&(!Object.hasOwn(a,'manualRows')||Array.isArray(a.manualRows)&&a.manualRows.length<=1000)&&(!Object.hasOwn(a,'events')||Array.isArray(a.events)&&a.events.length<=300)&&(!Object.hasOwn(a,'active')||typeof a.active==='boolean')}
function createArchive(storage){return{
 save(session,payload){const key=prefix+session;try{if(!validArchive(payload,session))return false;const serialized=JSON.stringify(payload);if(storage.getItem(key)===serialized)return true;storage.setItem(key,serialized);return true}catch{return false}},
 list(){const out=[];try{for(let i=0;i<storage.length;i++){const k=storage.key(i);if(!k?.startsWith(prefix))continue;try{const a=JSON.parse(storage.getItem(k));if(validArchive(a,k.slice(prefix.length)))out.push(a)}catch{}}}catch{}return out.sort((a,b)=>(b.savedAt??0)-(a.savedAt??0))},
 read(session){try{const a=JSON.parse(storage.getItem(prefix+session));return validArchive(a,session)?a:null}catch{return null}}
}}
root.AtlasBetaResearch=Object.freeze({discontinuity,createArchive});
})(globalThis);