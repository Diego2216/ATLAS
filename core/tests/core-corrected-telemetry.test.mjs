import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {once} from 'node:events';
import {scryptSync} from 'node:crypto';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
import {DatabaseSync} from 'node:sqlite';
const serverPath=fileURLToPath(new URL('../server.mjs',import.meta.url));
test('corrected Core distinguishes empty preview coverage from unverified configured coverage',{timeout:20000},async t=>{
 const dir=mkdtempSync(join(tmpdir(),'atlas-corrected-core-')),guard=join(dir,'guard.cjs');
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 writeFileSync(guard,"const deny=()=>{console.error('ATLAS_TEST_OUTBOUND_ATTEMPT');process.exit(91)};require('node:net').Socket.prototype.connect=deny;globalThis.WebSocket=class{constructor(){deny()}};globalThis.fetch=deny;",{mode:0o600});
 const email='fixture@example.invalid',password='fixture-only-password',salt=Buffer.alloc(16,30),hash=scryptSync(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});
 for(const preview of ['1','0']){
  const probe=createServer();probe.listen(0,'127.0.0.1');await once(probe,'listening');const port=probe.address().port;await new Promise(resolve=>probe.close(resolve));
  const child=spawn(process.execPath,['--experimental-sqlite','--require',guard,serverPath],{env:{PATH:process.env.PATH??'',HOST:'127.0.0.1',PORT:String(port),ATLAS_DATA_DIR:dir,ATLAS_CORE_READ_KEY:'fixture-read-key-only-'.repeat(2),ATLAS_EPHEMERAL_PREVIEW:preview,ATLAS_LOGIN_EMAIL:email,ATLAS_LOGIN_PASSWORD_HASH:'scrypt-v1:'+salt.toString('hex')+':'+hash.toString('hex')},stdio:['ignore','pipe','pipe']});
  const exited=once(child,'exit');let log='';child.stdout.on('data',b=>{log+=b});child.stderr.on('data',b=>{log+=b});
  try{
   for(let i=0;i<80&&!log.includes('collection starts paused');i++){assert.equal(child.exitCode,null,log);await delay(50)}assert.match(log,/collection starts paused/);
   const call=(path,{method='GET',cookie='',body}={})=>fetch('http://127.0.0.1:'+port+path,{method,headers:{origin:'https://atlas-core-preview.onrender.com',cookie,'content-type':'application/json',connection:'close'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(3000)});
   const health=await call('/healthz');assert.equal(health.status,200);const h=await health.json();assert.equal(h.collectorState,'PAUSED');assert.equal(h.operationalReady,false);assert.equal(h.execution,'disabled');
   assert.equal((await call('/mobile/status')).status,401);
   const login=await call('/auth/login',{method:'POST',body:{email,password}});assert.equal(login.status,200);const cookie=login.headers.get('set-cookie').split(';')[0];
   const status=await call('/mobile/status',{cookie});assert.equal(status.status,200);const x=await status.json();assert.equal(x.freshMarkets,preview==='1'?0:null);assert.equal(x.coverage.totalMarkets,preview==='1'?7:null);assert.equal(x.coverage.recordedTicks,preview==='1'?0:null);assert.equal(x.control.canResume,false);assert.equal(x.execution,'disabled');
   assert.equal((await call('/terminal',{cookie})).status,410);
   child.kill('SIGTERM');const [code,signal]=await exited;assert.equal(code,0,log);assert.equal(signal,null);assert.doesNotMatch(log,/ATLAS_TEST_OUTBOUND_ATTEMPT/);
  }finally{if(child.exitCode===null&&child.signalCode===null){child.kill('SIGKILL');await exited}}
 }
 const db=new DatabaseSync(join(dir,'atlas.sqlite'),{readOnly:true});try{assert.equal(db.prepare('SELECT count(*) AS n FROM ticks').get().n,0);assert.equal(db.prepare('SELECT count(*) AS n FROM sessions').get().n,2);assert.equal(db.prepare('SELECT count(*) AS n FROM sessions WHERE ended IS NULL').get().n,0)}finally{db.close()}
});
