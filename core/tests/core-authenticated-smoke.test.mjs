import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {once} from 'node:events';
import {scryptSync} from 'node:crypto';
import {mkdtempSync,rmSync,writeFileSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
import {DatabaseSync} from 'node:sqlite';
const serverPath=fileURLToPath(new URL('../server.mjs',import.meta.url));
async function port(){const s=createServer();s.listen(0,'127.0.0.1');await once(s,'listening');const p=s.address().port;await new Promise(resolve=>s.close(resolve));return p}
test('authenticated Core process: session, technical queries and persistent stop', {timeout:25000},async t=>{
 const dir=mkdtempSync(join(tmpdir(),'atlas-auth-smoke-')),guard=join(dir,'guard.cjs'),key='fixture-read-key-only-'.repeat(2),p=await port();
 const email='fixture@example.invalid',password='fixture-only-password',salt=Buffer.alloc(16,12),hash=scryptSync(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});
 writeFileSync(guard,"const net=require('node:net');const deny=()=>{console.error('ATLAS_TEST_OUTBOUND_ATTEMPT');process.exit(91)};net.Socket.prototype.connect=deny;globalThis.WebSocket=class{constructor(){deny()}};globalThis.fetch=deny;",{mode:0o600});
 const env={PATH:process.env.PATH??'',HOST:'127.0.0.1',PORT:String(p),ATLAS_DATA_DIR:dir,ATLAS_CORE_READ_KEY:key,ATLAS_EPHEMERAL_PREVIEW:'1',ATLAS_LOGIN_EMAIL:email,ATLAS_LOGIN_PASSWORD_HASH:'scrypt-v1:'+salt.toString('hex')+':'+hash.toString('hex')};
 const origin='https://atlas-core-preview.onrender.com',base='http://127.0.0.1:'+p;
 let child,exited,log='';
 async function start(){log='';child=spawn(process.execPath,['--experimental-sqlite','--require',guard,serverPath],{env,stdio:['ignore','pipe','pipe']});exited=once(child,'exit');child.stdout.on('data',b=>{log+=b});child.stderr.on('data',b=>{log+=b});for(let i=0;i<80&&!log.includes('collection starts paused');i++){assert.equal(child.exitCode,null,log);await delay(50)}assert.match(log,/collection starts paused/)}
 async function stop(){child.kill('SIGTERM');const [code,signal]=await exited;assert.equal(code,0,log);assert.equal(signal,null);assert.doesNotMatch(log,/ATLAS_TEST_OUTBOUND_ATTEMPT/)}
 t.after(async()=>{if(child&&child.exitCode===null&&child.signalCode===null){child.kill('SIGKILL');await exited}rmSync(dir,{recursive:true,force:true})});
 const call=(path,{method='GET',cookie='',body,from=origin,readKey=false}={})=>fetch(base+path,{method,headers:{origin:from,cookie,'content-type':'application/json',connection:'close',...(readKey?{authorization:'Bearer '+key}:{})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(3000)});
 const post=(path,body,cookie='',from=origin)=>call(path,{method:'POST',body,cookie,from});
 async function login(){const r=await post('/auth/login',{email,password});assert.equal(r.status,200);const c=r.headers.get('set-cookie');assert.match(c,/Secure; HttpOnly; SameSite=Strict/);return c.split(';')[0]}
 await start();
 assert.equal((await call('/mobile/status')).status,401);assert.equal((await call('/mobile/queries',{readKey:true})).status,401);
 assert.equal((await post('/auth/login',{email,password},'','https://example.invalid')).status,403);
 const cookie=await login();const cat=await call('/mobile/queries',{cookie});assert.equal(cat.status,200);assert.equal(cat.headers.get('cache-control'),'no-store');assert.equal((await cat.json()).accountAccess,false);
 const status=await call('/mobile/status',{cookie});assert.equal(status.status,200);const state=await status.json();assert.equal(state.execution,'disabled');assert.equal(state.control.state,'PAUSED');assert.equal(state.recovery.canResume,false);
 const history=await call('/mobile/history',{cookie});assert.equal(history.status,200);assert.equal((await history.json()).available,true);
 assert.equal((await call('/v1/status',{cookie})).status,401);assert.equal((await call('/admin/status',{cookie})).status,503);
 assert.equal((await post('/mobile/control',{action:'resume',confirm:true},cookie)).status,400);assert.equal((await post('/mobile/control',{action:'emergency',confirm:false},cookie)).status,400);
 const emergency=await post('/mobile/control',{action:'emergency',confirm:true},cookie);assert.equal(emergency.status,200);assert.equal((await emergency.json()).control.state,'EMERGENCY');
 assert.equal(JSON.parse(readFileSync(join(dir,'atlas-public-collector-stop.json'),'utf8')).state,'EMERGENCY');
 assert.equal((await post('/auth/logout',{},cookie)).status,200);assert.equal((await call('/mobile/status',{cookie})).status,401);
 await stop();await start();
 assert.equal((await call('/mobile/status',{cookie})).status,401);
 const second=await login(),persisted=await call('/mobile/status',{cookie:second});assert.equal(persisted.status,200);const after=await persisted.json();assert.equal(after.control.state,'EMERGENCY');assert.equal(after.control.canResume,false);assert.ok(after.recovery.reasons.includes('emergency_latched'));
 const pause=await post('/mobile/control',{action:'pause',confirm:true},second);assert.equal(pause.status,200);assert.equal((await pause.json()).control.state,'EMERGENCY');
 const health=await call('/healthz');assert.equal(health.status,200);assert.equal((await health.json()).operationalReady,false);
 await stop();
 const db=new DatabaseSync(join(dir,'atlas.sqlite'),{readOnly:true});try{assert.equal(db.prepare('SELECT count(*) AS n FROM ticks').get().n,0);const sessions=db.prepare('SELECT started,ended FROM sessions').all();assert.equal(sessions.length,2);assert.ok(sessions.every(s=>s.ended>=s.started))}finally{db.close()}
});
