'use strict';
(function(root){
const MARKETS=['R_100','R_75','R_50','R_25','R_10','RDBEAR','RDBULL'],CONTRACTS=['OVER','UNDER','DIFFER','MATCH'],KEY='atlas.research.protocol.v1';
const pct=x=>x===null?'—':(x*100).toFixed(2).replace('.',',')+'%';
function validContext(c){return !!c&&MARKETS.includes(c.market)&&CONTRACTS.includes(c.c)&&Number.isInteger(c.b)&&c.b>=0&&c.b<=9&&!(c.c==='OVER'&&c.b===9)&&!(c.c==='UNDER'&&c.b===0)}
const win=(d,c,b)=>c==='OVER'?d>b:c==='UNDER'?d<b:c==='DIFFER'?d!==b:d===b;
function baseline(c){if(!validContext(c))return null;return Array.from({length:10},(_,d)=>d).filter(d=>win(d,c.c,c.b)).length/10}
function wilson(k,n){if(!Number.isInteger(k)||!Number.isInteger(n)||k<0||k>n||n===0)return null;const p=k/n,z=1.95996398454,q=1+z*z/n,mid=(p+z*z/(2*n))/q,half=z*Math.sqrt((p*(1-p)+z*z/(4*n))/n)/q;return[Math.max(0,mid-half),Math.min(1,mid+half)]}
function groupKey(r){return [r.market,r.c,r.b].join(' / ')}
function validRow(r,s){return validContext(r)&&r.source==='public'&&r.session===s&&Number.isInteger(r.runId)&&r.runId>0&&Number.isSafeInteger(r.generation)&&r.generation>=0&&Number.isSafeInteger(r.epoch)&&r.epoch>0&&r.epoch<=4102444800&&Number.isSafeInteger(r.at)&&r.at>0&&r.at<=4102444800000&&Math.abs(r.at-r.epoch*1000)<600000&&Number.isInteger(r.d)&&r.d>=0&&r.d<=9&&typeof r.win==='boolean'&&r.win===win(r.d,r.c,r.b)&&typeof r.baseline==='number'&&Number.isFinite(r.baseline)&&Math.abs(r.baseline-baseline(r))<1e-8}
function collect(archives){
const groups=new Map(),global={archives:0,invalid:0,duplicates:0,conflicts:0,gaps:0,missingStart:0,manualExcluded:0};const seenSessions=new Set();
for(const a of Array.isArray(archives)?archives:[]){if(a?.schema!=='atlas.operational.research.v1'||typeof a.session!=='string'||!a.session.length||!Array.isArray(a.rows)||a.rows.length>1000||seenSessions.has(a.session)){global.invalid++;continue}seenSessions.add(a.session);global.archives++;global.manualExcluded+=Array.isArray(a.manualRows)?a.manualRows.length:0;
const starts=new Map(),ambiguous=new Set();for(const e of Array.isArray(a.events)?a.events:[])if(e?.type==='start'&&Number.isInteger(e.runId)&&e.runId>0&&Number.isSafeInteger(e.at)&&e.at>0){if(starts.has(e.runId)&&starts.get(e.runId)!==e.at)ambiguous.add(e.runId);else starts.set(e.runId,e.at)}for(const id of ambiguous)starts.delete(id);
const previous=new Map();
for(const r of a.rows){
if(!validRow(r,a.session)){global.invalid++;if(validContext(r)){const key=groupKey(r);const g=groups.get(key)??{key,context:{market:r.market,c:r.c,b:r.b},map:new Map(),invalid:0,duplicates:0,conflicts:0,gaps:0,missingStart:0};g.invalid++;groups.set(key,g)}continue}
const key=groupKey(r),g=groups.get(key)??{key,context:{market:r.market,c:r.c,b:r.b},map:new Map(),invalid:0,duplicates:0,conflicts:0,gaps:0,missingStart:0};groups.set(key,g);
const id=String(r.epoch),pkey=[key,r.runId,r.generation].join('|'),prev=previous.get(pkey);const gap=prev!==undefined&&(r.epoch<=prev||r.epoch-prev>3);previous.set(pkey,r.epoch);if(gap){g.gaps++;global.gaps++}
const start=starts.get(r.runId);if(start===undefined||start>r.at){g.missingStart++;global.missingStart++}
const clean={market:r.market,c:r.c,b:r.b,d:r.d,win:r.win,epoch:r.epoch,at:r.at,start:start!==undefined&&start<=r.at?start:null,session:a.session,runId:r.runId,generation:r.generation};
const old=g.map.get(id);if(old){g.duplicates++;global.duplicates++;if(old.d!==clean.d){g.conflicts++;global.conflicts++;g.map.delete(id);g.map.set(id,{conflict:true})}continue}g.map.set(id,clean);
}}
return{global,groups:[...groups.values()].map(g=>{const{map,...rest}=g;return{...rest,rows:[...map.values()].filter(x=>!x.conflict).sort((a,b)=>a.epoch-b.epoch||a.at-b.at)}}).sort((a,b)=>a.key.localeCompare(b.key))}
}
function describe(rows,c){
 const n=rows.length,k=rows.filter(x=>x.win).length;let loss=0,maxLoss=0,winStreak=0,maxWin=0,segments=0,previous=null;
 const counts=Array(10).fill(0);
 for(const r of rows){
  if(!Number.isInteger(r.d)||r.d<0||r.d>9||typeof r.win!=='boolean')throw Error('Amostra descritiva inválida');
  counts[r.d]++;
  const continuous=previous&&typeof r.session==='string'&&r.session===previous.session&&Number.isSafeInteger(r.runId)&&r.runId===previous.runId&&Number.isSafeInteger(r.generation)&&r.generation===previous.generation&&Number.isSafeInteger(r.epoch)&&Number.isSafeInteger(previous.epoch)&&r.epoch>previous.epoch&&r.epoch-previous.epoch<=3;
  if(!continuous){loss=0;winStreak=0;segments++}
  if(r.win){loss=0;winStreak++;maxWin=Math.max(maxWin,winStreak)}else{winStreak=0;loss++;maxLoss=Math.max(maxLoss,loss)}
  previous=r
 }
 return{n,k,loss:n-k,rate:n?k/n:null,baseline:baseline(c),ci:wilson(k,n),maxLoss,maxWin,segments,digitCounts:counts,intervalAssumption:'independent_samples_not_verified'}
}
function makeProtocol(c,n,threshold,now){if(!validContext(c)||!Number.isInteger(n)||n<200||n>10000||!(threshold===null||Number.isFinite(threshold)&&threshold>0&&threshold<1)||!Number.isSafeInteger(now)||now<=0)throw Error('Parâmetros do protocolo inválidos');return{schema:'atlas.research.protocol.v1',id:crypto.randomUUID(),context:{market:c.market,c:c.c,b:c.b},target:n,threshold,createdAt:now,status:'active'}}
function evaluate(p,data){
const g=data.groups.find(g=>g.key===groupKey(p.context));const eligible=(g?.rows??[]).filter(r=>r.start!==null&&r.start>=p.createdAt&&r.at>=p.createdAt&&r.epoch*1000>=p.createdAt-1000).slice(0,p.target);
const result=describe(eligible,p.context),integrity=!!g&&(g.invalid>0||g.conflicts>0||g.gaps>0||g.missingStart>0||g.duplicates>0);
return{...result,target:p.target,threshold:p.threshold,completed:result.n===p.target,integrityWarning:integrity,aboveBaseline:!integrity&&result.n===p.target&&result.ci?result.ci[0]>result.baseline:null,aboveThreshold:!integrity&&result.n===p.target&&result.ci&&p.threshold!==null?result.ci[0]>p.threshold:null}
}
// Archived protocols contain descriptive evidence, never executable signals.
function protocolMetadata(x){
 if(x?.schema!=='atlas.research.protocol.v1'||typeof x.id!=='string'||!/^[0-9a-f-]{36}$/i.test(x.id)||!validContext(x.context)||!Number.isInteger(x.target)||x.target<200||x.target>10000||!Number.isSafeInteger(x.createdAt)||x.createdAt<=0||x.createdAt>4102444800000||!['active','archived'].includes(x.status)||!(x.threshold===null||typeof x.threshold==='number'&&Number.isFinite(x.threshold)&&x.threshold>0&&x.threshold<1))return null;
 if(x.status==='archived'&&(!Number.isSafeInteger(x.archivedAt)||x.archivedAt<x.createdAt||x.archivedAt>4102444800000))return null;
 return {id:x.id,context:{market:x.context.market,c:x.context.c,b:x.context.b},target:x.target,createdAt:x.createdAt,status:x.status,archivedAt:x.status==='archived'?x.archivedAt:null}
}
function reviewProtocols(items){
 const accepted=[],seen=new Set();let invalid=0,duplicates=0;
 for(const x of Array.isArray(items)?items:[]){const m=protocolMetadata(x);if(!m){invalid++;continue}if(seen.has(m.id)){duplicates++;continue}seen.add(m.id);accepted.push(m)}
 return {protocols:accepted.sort((a,b)=>a.createdAt-b.createdAt),invalid,duplicates,independence:'not_verified'}
}
function createCollectionCache(){
 let signature=null,result=null;
 return Object.freeze({read(archives){const next=JSON.stringify(archives);if(result!==null&&signature===next)return result;const value=collect(archives);signature=next;result=value;return result},clear(){signature=null;result=null}})
}
// Read-only provenance audit. Disjoint observed identities do not prove independence.
function reviewSampleProvenance(a,b){
 const keys=rows=>{if(!Array.isArray(rows)||rows.length>10000)throw Error('Invalid sample');const set=new Set();let duplicate=0;for(const x of rows){if(!MARKETS.includes(x?.market)||!Number.isSafeInteger(x.epoch)||x.epoch<=0)throw Error('Invalid sample identity');const k=x.market+':'+x.epoch;if(set.has(k))duplicate++;set.add(k)}return{set,duplicate}};
 const x=keys(a),y=keys(b);let overlap=0;for(const k of x.set)if(y.set.has(k))overlap++;
 return {firstUnique:x.set.size,secondUnique:y.set.size,firstDuplicates:x.duplicate,secondDuplicates:y.duplicate,sharedIdentities:overlap,observedDisjoint:x.set.size>0&&y.set.size>0?overlap===0:null,independence:'not_verified'};
}
// Fixed chronological partition for data provenance only.
// Disjoint periods are not proof of independence or out-of-sample performance.
function reviewChronologicalSplit(rows,cutoffEpoch){
 if(!Array.isArray(rows)||rows.length>20000||!Number.isSafeInteger(cutoffEpoch)||cutoffEpoch<=0||cutoffEpoch>4102444800)throw Error('Invalid chronological review');
 const before=new Map(),after=new Map();let duplicates=0,invalid=0;
 for(const r of rows){
  if(!MARKETS.includes(r?.market)||!Number.isSafeInteger(r.epoch)||r.epoch<=0||r.epoch>4102444800){invalid++;continue}
  const group=r.epoch<cutoffEpoch?before:after,key=r.market+':'+r.epoch;
  if(group.has(key)){duplicates++;continue}group.set(key,r.epoch);
 }
 const summarize=m=>{const epochs=[...m.values()];return{unique:m.size,first:epochs.length?Math.min(...epochs):null,last:epochs.length?Math.max(...epochs):null}};
 return {cutoffEpoch,before:summarize(before),after:summarize(after),duplicates,invalid,independence:'not_verified',mode:'provenance_only',outOfSampleEvidence:'not_established'};
}
root.AtlasResearchRules=Object.freeze({reviewChronologicalSplit,reviewSampleProvenance,validContext,baseline,wilson,collect,describe,makeProtocol,evaluate,protocolMetadata,reviewProtocols,createCollectionCache});
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id);let latest=null,protocol=null;const cache=createCollectionCache();
function load(){try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(protocolMetadata(x))return x}catch{}return null}
function write(p){localStorage.setItem(KEY,JSON.stringify(p));protocol=p}
function context(){return root.AtlasDemoContext?.()}
function renderProtocol(){const c=context();$('researchContext').textContent=validContext(c)?'Contexto atual: '+groupKey(c):'Selecione o contexto em Operação.';protocol=load();$('researchRegister').disabled=!!protocol&&protocol.status==='active';$('researchArchive').disabled=!protocol||protocol.status!=='active';
if(!protocol){$('researchProtocolStatus').textContent='Nenhum protocolo registrado.';for(const id of ['researchProgress','researchRate','researchCI'])$(id).textContent='—';return}
const x=protocol.status==='archived'?protocol.final:latest?evaluate(protocol,latest):null;
$('researchProtocolStatus').textContent=groupKey(protocol.context)+' · '+(protocol.status==='archived'?'Arquivado':x?.completed?'Amostra planejada atingida':'Em coleta')+' · criado em '+new Date(protocol.createdAt).toLocaleString('pt-BR')+(x?.integrityWarning?' · integridade a revisar':'')+(protocol.threshold!==null?' · referência hipotética '+pct(protocol.threshold):'')+'. IC nominal; independência não comprovada. Não autoriza entradas.';
$('researchProgress').textContent=x?x.n+'/'+protocol.target:'—';$('researchRate').textContent=x?pct(x.rate):'—';$('researchCI').textContent=x?.ci?pct(x.ci[0])+' – '+pct(x.ci[1]):'—'}
function refresh(){try{const next=cache.read(root.AtlasResearchData?.()??[]);if(next===latest){renderProtocol();return}latest=next;const {global,groups}=latest;const n=groups.reduce((sum,g)=>sum+g.rows.length,0);$('researchStatus').textContent=global.archives+' sessões · '+n+' amostras únicas · '+global.manualExcluded+' manuais excluídas · '+global.invalid+' inválidas · '+global.duplicates+' duplicadas · '+global.gaps+' lacunas · '+global.missingStart+' sem início verificável.';$('researchGroups').replaceChildren(...groups.map(g=>{const x=describe(g.rows,g.context),row=document.createElement('div');row.className='listrow research-row';const label=document.createElement('span'),value=document.createElement('span');label.textContent=g.key+' · '+x.n+' amostras';value.textContent='Acerto '+pct(x.rate)+' | Ref. '+pct(x.baseline)+' | IC descritivo* '+(x.ci?pct(x.ci[0])+'–'+pct(x.ci[1]):'—')+' | '+(g.invalid||g.conflicts||g.gaps||g.missingStart?'revisar integridade':'descritivo');row.append(label,value);return row}));renderProtocol()}catch{latest=null;cache.clear();$('researchStatus').textContent='Dados locais indisponíveis. Não inferir resultados.';$('researchGroups').replaceChildren();$('researchProgress').textContent='—';$('researchRate').textContent='—';$('researchCI').textContent='—'}}
$('researchRefresh').onclick=refresh;
$('researchRegister').onclick=()=>{try{if(load()?.status==='active')return;const raw=$('researchThreshold').value.trim(),p=makeProtocol(context(),Number($('researchTarget').value),raw?Number(raw)/100:null,Date.now());write(p);refresh()}catch{$('researchProtocolStatus').textContent='Não foi possível registrar; confira os parâmetros e o armazenamento.'}};
$('researchArchive').onclick=()=>{try{const p=load();if(!p||p.status!=='active')return;refresh();if(!latest)return;const frozen={...p,status:'archived',archivedAt:Date.now(),final:evaluate(p,latest)};localStorage.setItem(KEY+'.'+p.id,JSON.stringify(frozen));write(frozen);renderProtocol()}catch{$('researchProtocolStatus').textContent='Falha ao arquivar; protocolo preservado.'}};
$('researchExport').onclick=()=>{refresh();if(!latest)return;const payload={schema:'atlas.research.report.v1',generatedAt:new Date().toISOString(),integrity:latest.global,groups:latest.groups.map(g=>{const{rows,...rest}=g;return{...rest,metrics:describe(rows,g.context)}}),protocol:load(),evaluation:load()?.status==='active'?evaluate(load(),latest):load()?.final??null};const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));a.href=url;a.download='atlas-research-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
let lastRefresh=0;setInterval(()=>{if(document.body.dataset.betaView==='analytics'&&Date.now()-lastRefresh>=5000){lastRefresh=Date.now();refresh()}},1000);refresh();
})(globalThis);
