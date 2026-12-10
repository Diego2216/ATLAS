'use strict';
(function(root){
const LIMITS=Object.freeze({sessionGrossLoss:300,dayGrossLoss:500,weekGrossLoss:1000,monthGrossLoss:2000,drawdown:2500,dayCount:20,maxEntries:20000});
const ZONE='America/Sao_Paulo',DAY_FORMAT=new Intl.DateTimeFormat('en-CA',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit'});
function cents(v){if(typeof v!=='number'||!Number.isFinite(v)||Math.abs(v*100-Math.round(v*100))>1e-6||Math.abs(v)>1000000)throw Error('Valor monetário inválido');return Math.round(v*100)}
function day(epoch){if(!Number.isSafeInteger(epoch)||epoch<=0||epoch>4102444800000)throw Error('Data inválida');const p=DAY_FORMAT.formatToParts(new Date(epoch));return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-')}
function bounds(now){const today=day(now),d=new Date(today+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return{today,week:d.toISOString().slice(0,10),month:today.slice(0,7)+'-01'}}
function validRow(x){return !!x&&Number.isSafeInteger(x.id)&&x.id>0&&Number.isSafeInteger(x.at)&&x.at>0&&x.at<=4102444800000&&Number.isInteger(x.cost)&&x.cost>0&&x.cost<=100&&Number.isInteger(x.profit)&&x.profit>=-x.cost&&x.profit<=100000000&&typeof x.run==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x.run)}
function normalize(x){if(!validRow(x))throw Error('Registro financeiro inválido');return{id:x.id,at:x.at,cost:x.cost,profit:x.profit,run:x.run}}
function make(storage){
const key=a=>{if(typeof a!=='string'||!/^DOT[0-9]+$/.test(a))throw Error('Conta DEMO inválida');return 'atlas.demo.ledger.v1.'+a};
function read(a){const raw=storage.getItem(key(a));if(raw===null)return[];const p=JSON.parse(raw);if(p?.schema!==1||!Array.isArray(p.rows)||p.rows.length>LIMITS.maxEntries)throw Error('Livro financeiro inválido');const seen=new Set();return p.rows.map(x=>{const v=normalize(x);if(seen.has(v.id))throw Error('Livro financeiro duplicado');seen.add(v.id);return v})}
function add(a,x){const row=normalize(x),rows=read(a),prior=rows.find(y=>y.id===row.id);if(prior){if(prior.cost!==row.cost||prior.profit!==row.profit)throw Error('Liquidação conflitante');return false}if(rows.length>=LIMITS.maxEntries)throw Error('Livro financeiro cheio');rows.push(row);storage.setItem(key(a),JSON.stringify({schema:1,rows}));return true}
return Object.freeze({read,add});
}
function stats(rows,now,run){if(!Array.isArray(rows)||rows.length>LIMITS.maxEntries)throw Error('Livro financeiro inválido');const seen=new Set(),b=bounds(now),out={today:0,week:0,month:0,total:0,dayLoss:0,weekLoss:0,monthLoss:0,sessionLoss:0,dayCount:0,win:0,loss:0,even:0,grossWin:0,grossLoss:0,stake:0,peak:0,drawdown:0,count:0};let equity=0;
for(const x of rows.slice().sort((a,b)=>a.at-b.at||a.id-b.id)){normalize(x);if(seen.has(x.id))throw Error('Livro financeiro duplicado');seen.add(x.id);if(x.at>now)throw Error('Relógio incompatível com livro financeiro');const d=day(x.at),loss=Math.max(0,-x.profit);out.count++;out.stake+=x.cost;out.total+=x.profit;equity+=x.profit;out.peak=Math.max(out.peak,equity);out.drawdown=Math.max(out.drawdown,out.peak-equity);out.grossWin+=Math.max(0,x.profit);out.grossLoss+=loss;if(x.profit>0)out.win++;else if(x.profit<0)out.loss++;else out.even++;
if(d===b.today){out.today+=x.profit;out.dayLoss+=loss;out.dayCount++}if(d>=b.week&&d<=b.today){out.week+=x.profit;out.weekLoss+=loss}if(d>=b.month&&d<=b.today){out.month+=x.profit;out.monthLoss+=loss}if(run&&x.run===run)out.sessionLoss+=loss}
return out}
function deny(rows,now,run,exposure,laboratory=false){if(!Number.isInteger(exposure)||exposure<1||exposure>500)throw Error('Exposição inválida');const x=stats(rows,now,run);if(rows.length>=LIMITS.maxEntries)return 'Livro financeiro cheio';if(laboratory===true)return null;if(x.sessionLoss+exposure>LIMITS.sessionGrossLoss)return 'Limite de perda bruta por teste';if(x.dayLoss+exposure>LIMITS.dayGrossLoss)return 'Limite de perda bruta diária';if(x.weekLoss+exposure>LIMITS.weekGrossLoss)return 'Limite de perda bruta semanal';if(x.monthLoss+exposure>LIMITS.monthGrossLoss)return 'Limite de perda bruta mensal';if(x.drawdown+exposure>LIMITS.drawdown)return 'Limite de drawdown histórico';if(x.dayCount>=LIMITS.dayCount)return 'Limite diário de contratos';return null}
// Audit only. Reference rows must contain explicit contract identifiers, not transaction IDs.
// No automatic ledger modification, order execution or inference of missing settlements.
function reviewReference(rows,reference){
 if(!Array.isArray(rows)||rows.length>LIMITS.maxEntries||!Array.isArray(reference)||reference.length>LIMITS.maxEntries)throw Error('Invalid audit input');
 const local=new Map(),official=new Map();
 for(const raw of rows){const x=normalize(raw);if(local.has(x.id))throw Error('Duplicate local contract');local.set(x.id,x)}
 for(const x of reference){if(!Number.isSafeInteger(x?.contractId)||x.contractId<=0||!Number.isSafeInteger(x.cost)||x.cost<0||!Number.isSafeInteger(x.profit)||x.profit< -x.cost||official.has(x.contractId))throw Error('Invalid reference record');official.set(x.contractId,{cost:x.cost,profit:x.profit})}
 let matched=0,unmatchedLocal=0,unmatchedReference=0,amountMismatch=0;
 for(const [id,x] of local){const y=official.get(id);if(!y){unmatchedLocal++;continue}if(x.cost!==y.cost||x.profit!==y.profit)amountMismatch++;else matched++}
 for(const id of official.keys())if(!local.has(id))unmatchedReference++;
 return {matched,unmatchedLocal,unmatchedReference,amountMismatch,coverageVerified:false,mode:'read_only'};
}
root.AtlasDemoLedger=Object.freeze({reviewReference,make,stats,deny,cents,LIMITS});
})(globalThis);
