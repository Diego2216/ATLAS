'use strict';
window.AtlasQuality=class{
constructor(symbols){this.symbols=[...symbols];this.reset('local')}
reset(source){this.source=source;this.started=Date.now();this.markets=Object.fromEntries(this.symbols.map(s=>[s,{count:0,first:null,last:null,gaps:0,maxGap:0,quote:null}]))}
receive(symbol,quote=null,at=Date.now()){const m=this.markets[symbol];if(!m)return;if(m.last!==null){const gap=Math.max(0,at-m.last);m.maxGap=Math.max(m.maxGap,gap);if(gap>15000)m.gaps++}m.first??=at;m.last=at;m.count++;if(typeof quote==='string')m.quote=quote}
snapshot(now=Date.now()){return this.symbols.map(symbol=>{const m=this.markets[symbol];return {symbol,...m,age:m.last===null?null:Math.max(0,now-m.last),status:m.last===null?'Sem dados':now-m.last>15000?'Desatualizado':'Recebido recentemente'}})}
};
window.AtlasProtocol=(()=>{
const version=1;const key='atlas.protocol.v1';
function create(input){const hypothesis=String(input.hypothesis||'').trim(),metric=String(input.metric||'').trim();if(hypothesis.length<10||hypothesis.length>1000||metric.length<3||metric.length>300)throw Error('Preencha hipótese (10–1000 caracteres) e métrica (3–300).');const n=Number(input.n);if(!Number.isInteger(n)||n<50||n>10000)throw Error('Amostra planejada entre 50 e 10.000.');return Object.freeze({version,id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),createdAt:new Date().toISOString(),hypothesis,metric,n,source:input.source,market:input.market,contract:input.contract,barrier:input.barrier,session:input.session})}
function load(){try{const p=JSON.parse(localStorage.getItem(key)||'null');return p&&p.version===version?p:null}catch{return null}}
function save(p){try{localStorage.setItem(key,JSON.stringify(p));return true}catch{return false}}
function clear(){try{localStorage.removeItem(key)}catch{}}
return{create,load,save,clear};
})();