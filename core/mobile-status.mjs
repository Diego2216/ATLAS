// Technical projection only; no balances, market prices, IDs or execution authorization.
export function projectMobileHealth(input,now=Date.now()){
 const valid=Number.isSafeInteger(now)&&now>0&&Number.isSafeInteger(input?.checkedAt)&&input.checkedAt>0&&input.checkedAt<=now&&now-input.checkedAt<=15000&&input.execution==='disabled'&&typeof input.healthy==='boolean';
 const base={schema:'atlas.mobile.health.v1',execution:'disabled',checkedAt:null,health:'NÃO CONFIRMADA',feed:'NÃO CONFIRMADO',storage:'NÃO CONFIRMADO',freshMarkets:null};
 if(!valid)return base;
 const markets=Array.isArray(input.markets)&&input.markets.length<=100?input.markets:null;
 const count=markets&&markets.every(m=>typeof m?.quality==='string')?markets.filter(m=>m.quality==='fresh').length:null;
 return {...base,checkedAt:input.checkedAt,health:input.healthy?'OBSERVADA':'FALHA',feed:input.healthy&&input.ready===true?'DISPONÍVEL':input.ready===false||!input.healthy?'INDISPONÍVEL':'NÃO CONFIRMADO',storage:input.storage==='ephemeral'?'TEMPORÁRIO':input.storage==='configured'?'CONFIGURADO':base.storage,freshMarkets:count};
}
