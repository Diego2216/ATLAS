import test from 'node:test';
import assert from 'node:assert/strict';
import '../src/beta-run056.js';
import '../src/beta-demo055.js';
const R=globalThis.AtlasDemoRunRules,B=globalThis.AtlasBetaDemo04;
const c={market:'R_100',c:'OVER',b:0,source:'public',running:true,locked:false,hidden:false,paper:false,n:100,age:100},a={id:'DOT1',currency:'USD',balance:100,age:100};
test('preflight separates protected and laboratory preparation',()=>{
 assert.equal(R.preflight(c,a),null);
 assert.match(R.preflight({...c,n:99},a),/Preparação/);
 assert.equal(R.preflight({...c,n:10},a,true),null);
 for(const n of [9,10.5])assert.match(R.preflight({...c,n},a,true),/Preparação/);
});
test('preflight rejects invalid accounts, balances and freshness',()=>{
 for(const x of [{...a,age:-1},{...a,balance:-1},{...a,id:'CR1'},{...a,currency:'BRL'},{...a,age:40001},null])assert.match(R.preflight(c,x,true),/Conecte/);
 for(const age of [-1,5001])assert.match(R.preflight({...c,age},a,true),/Tick/);
 assert.equal(R.preflight({...c,age:5000},a,true),null);
});
test('preflight preserves emergency, visibility, Paper and public feed gates',()=>{
 assert.match(R.preflight({...c,locked:true},a,true),/Emergência/);
 assert.match(R.preflight({...c,hidden:true},a,true),/Mantenha/);
 assert.match(R.preflight({...c,paper:true},a,true),/Encerre/);
 assert.match(R.preflight({...c,source:'replay'},a,true),/Conecte/);
});
test('DEMO connection accepts only approved endpoint with single OTP',()=>{
 const ok='wss://api.derivws.com/trading/v1/options/ws/demo?otp=fixture';
 assert.equal(B.demoURL(ok),ok);
 for(const u of ['wss://api.derivws.com/trading/v1/options/ws/real?otp=fixture','wss://example.invalid/trading/v1/options/ws/demo?otp=fixture','wss://api.derivws.com/trading/v1/options/ws/demo','wss://api.derivws.com/trading/v1/options/ws/demo?otp=fixture&otp=other','ws://api.derivws.com/trading/v1/options/ws/demo?otp=fixture','wss://user@api.derivws.com/trading/v1/options/ws/demo?otp=fixture'])assert.throws(()=>B.demoURL(u));
});
test('DEMO and REAL listings remain segregated and real IDs masked',()=>{
 const payload={data:[{account_type:'demo',status:'active',account_id:'DOT1234',balance:100,currency:'USD'},{account_type:'real',status:'active',account_id:'CR1234',balance:25,currency:'USD'}]};
 assert.equal(B.accounts(payload).length,1);assert.equal(B.realAccounts(payload).length,1);
 assert.equal(B.accounts(payload)[0].id,'DOT1234');assert.equal(B.realAccounts(payload)[0].id,undefined);
});
