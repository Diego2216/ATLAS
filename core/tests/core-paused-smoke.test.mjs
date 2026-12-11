import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {once} from 'node:events';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
import {DatabaseSync} from 'node:sqlite';
const serverPath=fileURLToPath(new URL('../server.mjs',import.meta.url));
async function port(){const s=createServer();s.listen(0,'127.0.0.1');await once(s,'listening');const p=s.address().port;await new Promise(resolve=>s.close(resolve));return p}
for(const preview of [false,true])test('paused Core process: '+(preview?'preview':'configured'),{timeout:25000},async t=>{
 const dir=mkdtempSync(join(tmpdir(),'atlas-core-smoke-')),guard=join(dir,'guard.cjs'),key='fixture-read-key-only-'.repeat(2),p=await port();
 // Fail loudly on any attempt to create an outbound socket or use global fetch/WebSocket in the child.
 // This is a test tripwire, not an OS-level network sandbox.
 writeFileSync(guard,"const net=require('node:net');const deny=()=>{console.error('ATLAS_TEST_OUTBOUND_ATTEMPT');process.exit(91)};net.Socket.prototype.connect=deny;globalThis.WebSocket=class{constructor(){deny()}};globalThis.fetch=deny;",{mode:0o600});
 const child=spawn(process.execPath,['--experimental-sqlite','--require',guard,serverPath],{env:{PATH:process.env.PATH??'',HOST:'127.0.0.1',PORT:String(p),ATLAS_DATA_DIR:dir,ATLAS_CORE_READ_KEY:key,ATLAS_EPHEMERAL_PREVIEW:preview?'1':'0'},stdio:['ignore','pipe','pipe']});
 const exited=once(child,'exit');let log='';child.stdout.on('data',b=>{log+=b});child.stderr.on('data',b=>{log+=b});
 t.after(async()=>{if(child.exitCode===null&&child.signalCode===null){child.kill('SIGKILL');await exited}rmSync(dir,{recursive:true,force:true})});
 const base='http://127.0.0.1:'+p,request=(path,auth=false,method='GET')=>fetch(base+path,{method,headers:{...(auth?{authorization:'Bearer '+key}:{}),connection:'close'},signal:AbortSignal.timeout(1500)});
 for(let i=0;i<80&&!log.includes('collection starts paused');i++){assert.equal(child.exitCode,null,log);await delay(50)}
 assert.match(log,/collection starts paused/);
 const health=await request('/healthz');assert.equal(health.status,200);assert.equal(health.headers.get('cache-control'),'no-store');const h=await health.json();assert.equal(h.serviceState,'RESPONDING');assert.equal(h.collectorState,'PAUSED');assert.equal(h.operationalReady,false);assert.equal(h.execution,'disabled');assert.equal(h.storage,preview?'ephemeral':'configured');
 if(preview){assert.equal(h.ready,false);assert.equal(h.markets.length,7);assert.ok(h.markets.every(m=>m.count===0))}else assert.equal(Object.hasOwn(h,'markets'),false);
 assert.equal((await request('/v1/status')).status,401);assert.equal((await request('/admin/status',true)).status,503);assert.equal((await request('/v1/status',true,'POST')).status,405);
 const status=await request('/v1/status',true);assert.equal(status.status,200);const s=await status.json();assert.equal(s.ready,false);assert.equal(s.execution,'disabled');assert.ok(s.markets.every(m=>m.count===0));
 // Cross one real maintenance interval. This is not a long-duration uptime test.
 await delay(5300);assert.equal(child.exitCode,null,log);const after=await request('/healthz');assert.equal(after.status,200);assert.equal((await after.json()).operationalReady,false);
 child.kill('SIGTERM');const [code,signal]=await exited;assert.equal(code,0,log);assert.equal(signal,null);assert.doesNotMatch(log,/ATLAS_TEST_OUTBOUND_ATTEMPT/);
 const db=new DatabaseSync(join(dir,'atlas.sqlite'),{readOnly:true});try{assert.equal(db.prepare('SELECT count(*) AS n FROM ticks').get().n,0);const sessions=db.prepare('SELECT started,ended FROM sessions').all();assert.equal(sessions.length,1);assert.ok(sessions[0].ended>=sessions[0].started)}finally{db.close()}
});
