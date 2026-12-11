// Validate the public operational health contract. No credentials or market signals.
export function auditHealth(payload, now=Date.now()) {
 const issues=[];
 const validCount=n=>Number.isSafeInteger(n)&&n>=0;
 if(!payload || typeof payload!=='object' || Array.isArray(payload)) return {ok:false,issues:['invalid_payload']};
 if(payload.service!=='atlas-core') issues.push('unexpected_service');
 if(payload.execution!=='disabled') issues.push('execution_not_disabled');
 if(payload.healthy!==true) issues.push('collector_unhealthy');
 if(!Number.isFinite(payload.checkedAt)||Math.abs(now-payload.checkedAt)>60000) issues.push('health_timestamp_invalid_or_stale');
 if(payload.storage==='ephemeral') {
   if(!Array.isArray(payload.markets)||payload.markets.length!==7) issues.push('market_coverage_invalid');
   else {
     const expected=new Set(['R_100','R_75','R_50','R_25','R_10','RDBEAR','RDBULL']);
     for(const m of payload.markets) {
       if(!m||!expected.delete(m.market)) {issues.push('market_identity_invalid');continue;}
       if(!validCount(m.count)||!validCount(m.gaps)||m.gaps>m.count) issues.push('invalid_counters');
       if(m.quality!=='fresh'||!validCount(m.age)||m.age>5000||m.count===0) issues.push('feed_not_fresh');
     }
     if(expected.size) issues.push('market_coverage_invalid');
   }
   if(payload.ready!==true) issues.push('feed_not_ready');
 } else if(payload.storage==='configured') {
   issues.push('public_feed_visibility_unavailable');
 } else issues.push('unknown_storage');
 return {ok:issues.length===0,issues:[...new Set(issues)],persistentStorageVerified:false};
}
