// Isolated platform probe. Not the ATLAS Core and not a production endpoint.
const health=Object.freeze({schema:'atlas.cloud.probe.v1',scope:'technical-probe',serviceState:'RESPONDING',coreIntegrated:false,storageIntegrated:false,collectorState:'NOT_IMPLEMENTED',execution:'disabled',operationalReady:false});
function reply(request,status,body,extra={}){
 return new Response(request.method==='HEAD'?null:JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'; base-uri 'none'",'Permissions-Policy':'camera=(), microphone=(), geolocation=()',...extra}});
}
export default Object.freeze({
 fetch(request){
  const url=new URL(request.url);
  if(url.pathname!=='/healthz')return reply(request,404,{error:'not_found'});
  if(request.method!=='GET'&&request.method!=='HEAD')return reply(request,405,{error:'method_not_allowed'},{Allow:'GET, HEAD'});
  if(url.search)return reply(request,400,{error:'query_not_supported'});
  return reply(request,200,health);
 }
});
