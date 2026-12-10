// External ATLAS health probe. Node 18+. Run outside Render; no credentials or orders.
function classifyHealth(status, data, now) {
  if (status !== 200) return {state:"UNAVAILABLE",cause:"HTTP_"+status};
  if (!data || data.service !== "atlas-core" || typeof data.healthy !== "boolean" || !Number.isFinite(data.checkedAt)) return {state:"UNVERIFIED",cause:"INVALID_HEALTH_RESPONSE"};
  if (Math.abs(now-data.checkedAt)>120000) return {state:"UNVERIFIED",cause:"STALE_HEALTH_RESPONSE"};
  if (!data.healthy) return {state:"UNAVAILABLE",cause:"CORE_UNHEALTHY"};
  if (data.ready !== true) return {state:"DEGRADED",cause:"FEED_NOT_CONFIRMED_READY"};
  return {state:"REACHABLE",cause:"CORE_AND_PUBLIC_FEED_READY"};
}
const URL = "https://atlas-core-preview.onrender.com/healthz";
const started = Date.now();
let result;
try {
  const response = await fetch(URL,{method:"GET",redirect:"manual",cache:"no-store",headers:{accept:"application/json"},signal:AbortSignal.timeout(90000)});
  let data = null;
  if(response.status===200) { try { data=await response.json(); } catch {} }
  result=classifyHealth(response.status,data,Date.now());
  result.httpStatus=response.status;
} catch(error) {
  result={state:"UNAVAILABLE",cause:error.name==="TimeoutError"?"TIMEOUT":"NETWORK_ERROR"};
}
console.log(JSON.stringify({...result,checkedAt:new Date().toISOString(),durationMs:Date.now()-started,scope:"PUBLIC_CORE_ONLY"}));
process.exitCode=result.state==="REACHABLE"?0:1;
