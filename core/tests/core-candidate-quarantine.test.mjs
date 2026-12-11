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
test('real candidate Core quarantines legacy routes with and without authentication',{timeout:15000},async t=>{
 const dir=mkdtempSync(join(tmpdir(),'atlas-quarantine-')),guard=join(dir,'guard.cjs');
 const probe=createServer();probe.listen(0,'127.0.0.1');await once(probe,'listening');const port=probe.address().port;await new Promise(resolve=>probe.close(resolve));
 const email='fixture@example.invalid',password='fixture-only-password',salt=Buffer.alloc(16,17),hash=scryptSync(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});
 const key='fixture-read-key-only-'.repeat(2),origin='https://atlas-core-preview.onrender.com';
 writeFileSync(guard,"const deny=()=>{console.error('ATLAS_TEST_OUTBOUND_ATTEMPT');process.exit(91)};require('node:net').Socket.prototype.connect=deny;globalThis.WebSocket=class{constructor(){deny()}};globalThis.fetch=deny;",{mode:0o600});
 const child=spawn(process.execPath,['--experimental-sqlite','--require',guard,serverPath],{env:{PATH:process.env.PATH??'',HOST:'127.0.0.1',PORT:String(port),ATLAS_DATA_DIR:dir,ATLAS_CORE_READ_KEY:key,ATLAS_EPHEMERAL_PREVIEW:'1',ATLAS_LOGIN_EMAIL:email,ATLAS_LOGIN_PASSWORD_HASH:'scrypt-v1:'+salt.toString('hex')+':'+hash.toString('hex')},stdio:['ignore','pipe','pipe']});
 const exited=once(child,'exit');let log='';child.stdout.on('data',b=>{log+=b});child.stderr.on('data',b=>{log+=b});
 t.after(async()=>{if(child.exitCode===null&&child.signalCode===null){child.kill('SIGKILL');await exited}rmSync(dir,{recursive:true,force:true})});
 for(let i=0;i<80&&!log.includes('collection starts paused');i++){assert.equal(child.exitCode,null,log);await delay(50)}assert.match(log,/collection starts paused/);
 const call=(path,{method='GET',cookie='',readKey=false,body}={})=>fetch('http://127.0.0.1:'+port+path,{method,redirect:'manual',headers:{origin,cookie,'content-type':'application/json',connection:'close',...(readKey?{authorization:'Bearer '+key}:{})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(3000)});
 for(const path of ['/','/login']){const r=await call(path);assert.equal(r.status,302);assert.equal(r.headers.get('location'),'/mobile/');assert.equal(r.headers.get('cache-control'),'no-store')}
 const login=await call('/auth/login',{method:'POST',body:{email,password}});assert.equal(login.status,200);const cookie=login.headers.get('set-cookie').split(';')[0];
 for(const auth of [{},{cookie},{readKey:true}])for(const path of ['/terminal','/terminal?v=063','/terminal/legacy','/src','/src/legacy.js','/login-client.js'])for(const method of ['GET','POST']){const r=await call(path,{...auth,method});assert.equal(r.status,410,path);assert.equal((await r.json()).error,'legacy_surface_suspended')}
 for(const auth of [{},{cookie},{readKey:true}]){const r=await call('/admin/status',auth);assert.equal(r.status,503);assert.equal((await r.json()).execution,'disabled')}
 assert.equal((await call('/mobile/queries',{readKey:true})).status,401);const q=await call('/mobile/queries',{cookie});assert.equal(q.status,200);assert.equal((await q.json()).accountAccess,false);
 const status=await call('/healthz');assert.equal(status.status,200);const state=await status.json();assert.equal(state.collectorState,'PAUSED');assert.equal(state.operationalReady,false);assert.equal(state.execution,'disabled');
 child.kill('SIGTERM');const [code,signal]=await exited;assert.equal(code,0,log);assert.equal(signal,null);assert.doesNotMatch(log,/ATLAS_TEST_OUTBOUND_ATTEMPT/);
 const db=new DatabaseSync(join(dir,'atlas.sqlite'),{readOnly:true});try{assert.equal(db.prepare('SELECT count(*) AS n FROM ticks').get().n,0);assert.equal(db.prepare('SELECT count(*) AS n FROM sessions WHERE ended IS NULL').get().n,0)}finally{db.close()}
});
