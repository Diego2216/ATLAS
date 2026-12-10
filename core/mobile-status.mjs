// Technical projection only; no balances, market prices, IDs or execution authorization.
function coverage(input,healthy){
 const unknown={totalMarkets:null,delayedMarkets:null,staleMarkets:null,emptyMarkets:null,recordedTicks:null,discontinuities:null};
 if(!healthy||!Array.isArray(input)||!input.length||input.length>100)return unknown;
 const seen=new Set(),quality=new Set(['fresh','delayed','stale','empty']);
 let delayed=0,stale=0,empty=0,ticks=0,gaps=0;
 for(const m of input){
  if(typeof m?.market!=='string'||!(/^[A-Z0-9_]{1,32}$/).test(m.market)||seen.has(m.market)||!quality.has(m.quality)||!Number.isSafeInteger(m.count)||m.count<0||!Number.isSafeInteger(m.gaps)||m.gaps<0||m.gaps>m.count)return unknown;
  if((m.quality==='empty')!==(m.count===0))return unknown;
  seen.add(m.market);if(m.quality==='delayed')delayed++;if(m.quality==='stale')stale++;if(m.quality==='empty')empty++;ticks+=m.count;gaps+=m.gaps;
  if(!Number.isSafeInteger(ticks)||!Number.isSafeInteger(gaps))return unknown;
 }
 return {totalMarkets:seen.size,delayedMarkets:delayed,staleMarkets:stale,emptyMarkets:empty,recordedTicks:ticks,discontinuities:gaps};
}
const accountAvailability=()=>({status:'INDISPONÍVEL',reason:'Acesso exclusivamente consultivo ainda não homologado'});
export function projectMobileHealth(input,now=Date.now()){
 const valid=Number.isSafeInteger(now)&&now>0&&Number.isSafeInteger(input?.checkedAt)&&input.checkedAt>0&&input.checkedAt<=now&&now-input.checkedAt<=15000&&input.execution==='disabled'&&typeof input.healthy==='boolean';
 const base={schema:'atlas.mobile.health.v1',execution:'disabled',checkedAt:null,health:'NÃO CONFIRMADA',feed:'NÃO CONFIRMADO',storage:'NÃO CONFIRMADO',freshMarkets:null,coverage:coverage(null,false),account:accountAvailability()};
 if(!valid)return base;
 const markets=Array.isArray(input.markets)&&input.markets.length<=100?input.markets:null;
 const count=markets&&markets.every(m=>typeof m?.quality==='string')?markets.filter(m=>m.quality==='fresh').length:null;
 return {...base,checkedAt:input.checkedAt,health:input.healthy?'OBSERVADA':'FALHA',feed:input.healthy&&input.ready===true?'DISPONÍVEL':input.ready===false||!input.healthy?'INDISPONÍVEL':'NÃO CONFIRMADO',storage:input.storage==='ephemeral'?'TEMPORÁRIO':input.storage==='configured'?'CONFIGURADO':base.storage,freshMarkets:count,coverage:coverage(markets,input.healthy),account:accountAvailability()};
}
