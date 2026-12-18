import test from 'node:test';
import assert from 'node:assert/strict';
import {createDerivReader} from '../deriv-reader.mjs';

function fixture({mode='DEMO',account={},balance={},env={},url,rows,hang=false,wrong=false,denied=false}={}) {
  const id=mode==='DEMO'?'DOT100':'CR200';
  const type=mode.toLowerCase();
  const calls=[],frames=[];
  let sockets=0,closed=0,time=100;
  const options={ATLAS_DERIV_APP_ID:'app1',ATLAS_DERIV_DEMO_ACCOUNT_ID:'DOT100',
    ATLAS_DERIV_REAL_ACCOUNT_ID:'CR200',ATLAS_DERIV_DEMO_TOKEN:'fixtureD',ATLAS_DERIV_REAL_TOKEN:'fixtureR',...env};
  const request=async (path,init)=>{
    calls.push({path,...init});
    if (denied) throw Error('fixtureD');
    return {ok:true,json:async()=>({data:init.method==='GET'?
      [{account_type:type,account_id:id,status:'active',currency:'USD',balance:20,...account}]:
      {url:url??'wss://api.derivws.com/trading/v1/options/ws/'+type+'?otp=fixtureOTP'}})};
  };
  class Socket {
    constructor(){sockets++;if(!hang)queueMicrotask(()=>this.onopen())}
    close(){closed++}
    send(frame){
      frames.push(JSON.parse(frame));
      const transactions=rows??[{transaction_id:7,transaction_time:1000,amount:5,action_type:'deposit',balance_after:20,longcode:'private'}];
      const payload=JSON.parse(frame).req_id===1?
        {msg_type:'balance',req_id:wrong?3:1,balance:{loginid:id,currency:'USD',balance:20,...balance}}:
        {msg_type:'statement',req_id:2,statement:{count:transactions.length,transactions}};
      queueMicrotask(()=>this.onmessage({data:JSON.stringify(payload)}));
    }
  }
  const reader=createDerivReader(options,{request,Socket,now:()=>time,timeout:hang?30:1000});
  return {read:()=>reader.read(mode),calls,frames,reader,counts:()=>[sockets,closed],advance:()=>time+=15001};
}
for(const mode of ['DEMO','REAL']) test(mode+' only requests balance and statement for matching identity',async()=>{
  const f=fixture({mode}),result=await f.read();
  assert.equal(result.mode,mode);
  assert.deepEqual(result.transactions,[{time:1000,action:'deposit',amount:5,after:20}]);
  assert.doesNotMatch(JSON.stringify(result),/fixture|DOT100|CR200|private/);
  assert.deepEqual(f.frames,[{balance:1,req_id:1},{statement:1,limit:25,req_id:2}]);
  assert.deepEqual(f.calls.map(c=>c.method),['GET','POST']);
  assert.ok(f.calls.every(c=>c.redirect==='error'&&c.headers.Authorization==='Bearer fixture'+mode[0]));
  assert.deepEqual(f.counts(),[1,1]);
});
for(const [label,input,maxFrames] of [
  ['inactive',{account:{status:'inactive'}},0],
  ['wrong account type',{account:{account_type:'real'}},0],
  ['wrong REST account',{account:{account_id:'DOT101'}},0],
  ['foreign host',{url:'wss://api.derivws.com.invalid/trading/v1/options/ws/demo?otp=x'},0],
  ['wrong websocket mode',{url:'wss://api.derivws.com/trading/v1/options/ws/real?otp=x'},0],
  ['duplicate otp',{url:'wss://api.derivws.com/trading/v1/options/ws/demo?otp=x&otp=y'},0],
  ['wrong login',{balance:{loginid:'CR200'}},1],
  ['wrong currency',{balance:{currency:'EUR'}},1],
  ['wrong correlation',{wrong:true},1],
  ['invalid balance',{balance:{balance:null}},1],
  ['malformed ledger',{rows:[{}]},2],
  ['duplicate transactions',{rows:Array(2).fill({transaction_id:1,amount:1,transaction_time:5,action_type:'sell',balance_after:10})},2],
  ['transport exception',{denied:true},0]
]) test('reject '+label+' without returning secrets',async()=>{
  const f=fixture(input);
  assert.deepEqual(await f.read(),{error:'UNVERIFIED'});
  assert.equal(f.frames.length,maxFrames);
  const [opened,closed]=f.counts();
  assert.equal(opened,closed);
});
test('no shared tokens, missing credentials or fallback',async()=>{
  for(const env of [{ATLAS_DERIV_REAL_TOKEN:'fixtureD'},{ATLAS_DERIV_DEMO_TOKEN:''},{ATLAS_DERIV_REAL_ACCOUNT_ID:'DOT100'}]){
    const f=fixture({env});
    assert.deepEqual(await f.read(),{error:'UNAVAILABLE'});
    assert.equal(f.calls.length,0);
  }
});
test('concurrent calls and cooldown prevent OTP replay',async()=>{
  const f=fixture();
  const first=f.read();
  assert.equal((await f.read()).error,'LIMITED');
  await first;
  assert.equal((await f.read()).error,'LIMITED');
  f.advance();
  assert.equal((await f.read()).balance,20);
  assert.deepEqual(f.counts(),[2,2]);
});
test('timeout closes stalled socket',async()=>{
  const f=fixture({hang:true});
  assert.equal((await f.read()).error,'INTERRUPTED');
  assert.deepEqual(f.counts(),[1,1]);
});
test('shutdown cancels pending read and prevents reconnect',async()=>{
  const f=fixture({hang:true});
  const result=f.read();
  await new Promise(r=>setImmediate(r));
  f.reader.close();
  assert.equal((await result).error,'INTERRUPTED');
  assert.equal((await f.read()).error,'UNAVAILABLE');
  assert.deepEqual(f.counts(),[1,1]);
});
