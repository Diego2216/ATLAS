// Offline technical fixtures only. No database, network, credentials or automatic restore.
const MAX_ROWS=120;
const invalid=()=>{throw Error('Invalid technical snapshot')};
function exact(value,keys){return value!==null&&typeof value==='object'&&!Array.isArray(value)&&Object.getPrototypeOf(value)===Object.prototype&&Reflect.ownKeys(value).length===keys.length&&keys.every(k=>Object.hasOwn(value,k)&&Object.getOwnPropertyDescriptor(value,k).get===undefined&&Object.getOwnPropertyDescriptor(value,k).set===undefined)}
function normalize(rows){
 if(!Array.isArray(rows)||rows.length>MAX_ROWS)invalid();
 const ids=new Set(),out=[];
 for(const row of rows){
  if(!exact(row,['probeId','observedAt','state'])||typeof row.probeId!=='string'||!/^fixture-[a-z0-9-]{1,40}$/.test(row.probeId)||!Number.isSafeInteger(row.observedAt)||row.observedAt<1||!['RESPONDING','UNAVAILABLE'].includes(row.state)||ids.has(row.probeId))invalid();
  ids.add(row.probeId);out.push({probeId:row.probeId,observedAt:row.observedAt,state:row.state});
 }
 return out.sort((a,b)=>a.probeId<b.probeId?-1:a.probeId>b.probeId?1:0);
}
export function makeSnapshot(rows){return {schema:'atlas.cloud.snapshot.v1',scope:'technical-probe',rows:normalize(rows)}}
export function compareSnapshot(snapshot,current){
 if(!exact(snapshot,['schema','scope','rows'])||snapshot.schema!=='atlas.cloud.snapshot.v1'||snapshot.scope!=='technical-probe')invalid();
 const desired=normalize(snapshot.rows),existing=normalize(current),lookup=new Map(existing.map(row=>[row.probeId,row]));
 let missing=0,conflicts=0,matched=0;
 for(const row of desired){const old=lookup.get(row.probeId);if(!old)missing++;else if(old.observedAt!==row.observedAt||old.state!==row.state)conflicts++;else matched++}
 const extra=existing.length-matched-conflicts;
 return {scope:'technical-probe',matched,missing,conflicts,extra,state:conflicts||extra?'REVIEW_REQUIRED':missing?'RESTORE_REVIEW':'MATCH',restoreExecuted:false,cloudValidated:false};
}
