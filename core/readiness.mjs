const MARKETS=Object.freeze(['R_100','R_75','R_50','R_25','R_10','RDBEAR','RDBULL']);
// Stored recent ticks alone are insufficient while the connection is recovering.
export function feedReady(snapshot){
 if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot))return false;
 const {healthy,phase,markets}=snapshot;
 if(healthy!==true||phase!=='live'||!Array.isArray(markets)||markets.length!==MARKETS.length)return false;
 const seen=new Set();
 for(const m of markets){if(!MARKETS.includes(m?.market)||seen.has(m.market)||m.quality!=='fresh'||!Number.isSafeInteger(m.count)||m.count<=0||!Number.isSafeInteger(m.gaps)||m.gaps<0||m.gaps>m.count||!Number.isSafeInteger(m.age)||m.age<0||m.age>5000)return false;seen.add(m.market)}
 return true;
}
