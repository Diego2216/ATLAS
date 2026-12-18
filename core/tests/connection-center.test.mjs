import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {randomBytes,scryptSync} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createLogin} from '../login.mjs';
import {createCenter} from '../connection-center.mjs';

function fixture(){
  let ready=true,time=10;
  const center=createCenter({health:()=>({ready}),now:()=>time,reader:{
    configured:()=>false,read:()=>{throw Error('unexpected broker access')}
  }});
  function command(action,mode='DEMO',options={}){
    const {accounts,boot}=center.status();
    const a=accounts.find(a=>a.mode===mode);
    return {boot,mode,action,revision:a.control.revision,profileRevision:a.profile.revision,...options};
  }
  return {center,command,send:(...args)=>center.handle(command(...args)),
    health:v=>ready=v,advance:()=>time+=60001};
}
test('isolated simulation pauses on lost health and never auto-resumes',async()=>{
  const f=fixture();
  const {accounts}=await f.send('START');
  assert.deepEqual(accounts.map(a=>a.control.state),['RUNNING','STOPPED']);
  assert.ok(accounts.every(a=>!a.control.liveExecutionAllowed));
  f.health(false);f.center.tick();f.health(true);
  assert.equal(f.center.status().accounts[0].control.state,'PAUSED');
  await f.send('RESUME');f.advance();
  assert.equal(f.center.status().accounts[0].control.state,'PAUSED');
});
test('revision and boot prevent stale commands and cross-restart activation',async()=>{
  const f=fixture(),start=f.command('START');
  assert.equal((await fixture().center.handle(start)).error,'STALE');
  await f.send('PROFILE','DEMO',{changes:{limits:{dayLossMinor:60}}});
  assert.equal((await f.center.handle(start)).error,'STALE');
  assert.equal(f.center.status().accounts[1].profile.limits.dayLossMinor,null);
});
test('emergency overrides stale views and stop cannot clear it',async()=>{
  const f=fixture();
  await f.send('START','REAL');
  assert.equal((await f.send('PROFILE','REAL',{changes:{limits:{dayLossMinor:1}}})).error,'BLOCKED');
  await f.center.handle({action:'EMERGENCY',mode:'REAL'});
  assert.equal((await f.send('STOP','REAL')).accounts[1].control.state,'EMERGENCY_LOCK');
  assert.equal((await f.send('RESET','REAL')).accounts[1].control.state,'STOPPED');
  assert.equal((await f.send('BUY')).error,'UNKNOWN_COMMAND');
  assert.equal((await f.center.handle({mode:'demo'})).error,'INVALID_MODE');
});
test('private endpoint enforces session, same origin, no query strings and no cache',async t=>{
  const salt=randomBytes(16),password=randomBytes(16).toString('hex'),email='test@example.invalid';
  const hash=scryptSync(password,salt,64,{N:32768,r:8,p:1,maxmem:67108864});
  const origin='https://atlas-core-preview.onrender.com';
  const {center}=fixture();
  const app=createLogin({ATLAS_LOGIN_EMAIL:email,ATLAS_LOGIN_PASSWORD_HASH:
    'scrypt-v1:'+salt.toString('hex')+':'+hash.toString('hex')},fileURLToPath(new URL('../../',import.meta.url)),{center});
  const server=createServer(async(req,res)=>{
    if(!await app.handle(req,res,new URL(req.url,'http://localhost')))res.writeHead(404).end();
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>server.close());
  const base='http://127.0.0.1:'+server.address().port;
  const path=base+'/connections/api';
  assert.equal((await fetch(path)).status,401);
  const login=await fetch(base+'/auth/login',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({email,password})});
  const cookie=login.headers.get('set-cookie').split(';')[0];
  const headers={cookie,origin,'Content-Type':'application/json'};
  const response=await fetch(path,{headers});
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert.equal((await response.json()).execution,'disabled');
  assert.equal((await fetch(path+'?action=START',{headers})).status,400);
  const post={method:'POST',body:JSON.stringify({action:'EMERGENCY',mode:'DEMO'})};
  assert.equal((await fetch(path,{...post,headers:{...headers,origin:'https://invalid.example'}})).status,403);
  assert.equal((await fetch(path,{...post,headers})).status,200);
  await fetch(base+'/auth/logout',{method:'POST',headers});
  assert.equal((await fetch(path,{headers})).status,401);
});
