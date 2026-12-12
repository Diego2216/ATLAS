// Isolated platform probe. Not the ATLAS Core and not a production endpoint.
import {createProbeStore} from './probe-store.mjs';
const storageFixture=Object.freeze({probeId:'fixture-001',observedAt:1797092160000,state:'RESPONDING'});
const health=Object.freeze({schema:'atlas.cloud.probe.v1',scope:'technical-probe',serviceState:'RESPONDING',coreIntegrated:false,storageIntegrated:false,collectorState:'NOT_IMPLEMENTED',execution:'disabled',operationalReady:false});
function reply(request,status,body,extra={}){
 return new Response(request.method==='HEAD'?null:JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'; base-uri 'none'",'Permissions-Policy':'camera=(), microphone=(), geolocation=()',...extra}});
}
async function storageStatus(env){
 try{
  const row=await createProbeStore(env?.DB).read(storageFixture.probeId);
  return row&&row.observedAt===storageFixture.observedAt&&row.state===storageFixture.state?'VERIFIED':'FIXTURE_MISMATCH';
 }catch{return 'UNAVAILABLE'}
}
export default Object.freeze({
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname!=='/healthz'&&url.pathname!=='/storagez')return reply(request,404,{error:'not_found'});
  if(request.method!=='GET'&&request.method!=='HEAD')return reply(request,405,{error:'method_not_allowed'},{Allow:'GET, HEAD'});
  if(url.search)return reply(request,400,{error:'query_not_supported'});
  if(url.pathname==='/storagez'){
   const storageState=await storageStatus(env);
   return reply(request,storageState==='VERIFIED'?200:503,{schema:'atlas.cloud.storage.v1',scope:'technical-probe',storageState,coreIntegrated:false,execution:'disabled',operationalReady:false});
  }
  return reply(request,200,health);
 }
});
