import test from 'node:test';
import assert from 'node:assert/strict';
import '../src/beta-core061.js';
const {freshResponse,normalize}=globalThis.AtlasCoreRules;
const now=1796871208924;
test('public health timestamp must be recent and well formed',()=>{
 for(const t of [now,now-120000,now+120000])assert.equal(freshResponse(t,now),true);
 for(const t of [now-120001,now+120001,null,String(now),0,NaN])assert.equal(freshResponse(t,now),false);
});
test('legacy readiness assertion cannot make a recovering feed ready',()=>{
 const valid={service:'atlas-core',version:'0.6.1-preview',healthy:true,execution:'disabled',storage:'ephemeral',phase:'live',ready:true,checkedAt:now,markets:['R_100','R_75','R_50','R_25','R_10','RDBEAR','RDBULL'].map(market=>({market,count:29,gaps:0,quality:'fresh',age:100}))};
 assert.equal(normalize(valid).ready,true);
 assert.equal(normalize({...valid,phase:'retry'}).ready,false);
});
