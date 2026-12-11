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
const root=fileURLToPath(new URL('../',import.meta.url));
async function freePort(){const s=createServer();s.listen(0,'127.0.0.1');await once(s,'listening');const p=s.address().port;await new Promise(resolve=>s.close(resolve));return p}
test('real Core delivers exact Mobile assets with restrictive headers', {timeout:15000},async t=>{
 const dir=mkdtempSync(join(tmpdir(),'atlas-assets-')),port=await freePort(),guard=join(dir,'guard.cjs');
 writeFileSync(guard,"const deny=()=>{console.error('ATLAS_TEST_OUTBOUND_ATTEMPT');process.exit(91)};require('node:net').Socket.prototype.connect=deny;globalThis.WebSocket=class{constructor(){deny()}};globalThis.fetch=deny;",{mode:0o600});
 const salt=Buffer.alloc(16,13),hash=scryptSync('fixture-only-password',salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});
 const child=spawn(process.execPath,['--experimental-sqlite','--require',guard,join(root,'server.mjs')],{env:{PATH:process.env.PATH??'',HOST:'127.0.0.1',PORT:String(port),ATLAS_DATA_DIR:dir,ATLAS_CORE_READ_KEY:'fixture-read-key-only-'.repeat(2),ATLAS_EPHEMERAL_PREVIEW:'1',ATLAS_LOGIN_EMAIL:'fixture@example.invalid',ATLAS_LOGIN_PASSWORD_HASH:'scrypt-v1:'+salt.toString('hex')+':'+hash.toString('hex')},stdio:['ignore','pipe','pipe']});
 const exited=once(child,'exit');let log='';child.stdout.on('data',b=>log+=b);child.stderr.on('data',b=>log+=b);
 t.after(async()=>{if(child.exitCode===null&&child.signalCode===null){child.kill('SIGKILL');await exited}rmSync(dir,{recursive:true,force:true})});
 for(let i=0;i<80&&!log.includes('collection starts paused');i++){assert.equal(child.exitCode,null,log);await delay(50)}assert.match(log,/collection starts paused/);
 const get=path=>fetch('http://127.0.0.1:'+port+path,{headers:{connection:'close'},signal:AbortSignal.timeout(3000)});
 for(const [path,name,type] of [['/mobile/','mobile.html','text/html'],['/mobile/client.js','mobile-client.js','application/javascript'],['/mobile/sw.js','mobile-sw.js','application/javascript'],['/mobile/icon.svg','mobile-icon.svg','image/svg+xml'],['/mobile/manifest.webmanifest','mobile-manifest.webmanifest','application/manifest+json']]){
  const r=await get(path);assert.equal(r.status,200,path);assert.ok(r.headers.get('content-type').startsWith(type),path);assert.equal(r.headers.get('cache-control'),'no-store');assert.equal(r.headers.get('x-content-type-options'),'nosniff');assert.equal(r.headers.get('referrer-policy'),'no-referrer');assert.deepEqual(Buffer.from(await r.arrayBuffer()),readFileSync(join(root,name)),path);
  if(name==='mobile.html'){const csp=r.headers.get('content-security-policy');for(const required of ["default-src 'none'","script-src 'self'","connect-src 'self'","frame-ancestors 'none'","form-action 'self'","base-uri 'none'"])assert.ok(csp.includes(required),required);assert.ok(!csp.includes('https:')&&!csp.includes('wss:'))}
 }
 for(const p of ['/mobile/status','/mobile/history','/mobile/queries','/auth/status'])assert.equal((await get(p)).status,401,p);
 child.kill('SIGTERM');const [code,signal]=await exited;assert.equal(code,0,log);assert.equal(signal,null);assert.doesNotMatch(log,/ATLAS_TEST_OUTBOUND_ATTEMPT/);
});
test('Mobile HTML and client use matching unique element identifiers',()=>{
 const html=readFileSync(join(root,'mobile.html'),'utf8'),js=readFileSync(join(root,'mobile-client.js'),'utf8');const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);for(const [,id] of js.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.includes(id),id);assert.match(html,/<section[^>]+id="auth"[^>]*hidden/);assert.match(html,/<section[^>]+id="dashboard"[^>]*hidden/);assert.match(html,/<button[^>]+id="emergencyCollector"[^>]*disabled/);assert.match(html,/<button[^>]+id="pauseCollector"[^>]*disabled/);assert.match(html,/<script src="\/mobile\/client\.js" defer>/);
});
test('manifest and worker have local scope and no offline private cache',()=>{
 const manifest=JSON.parse(readFileSync(join(root,'mobile-manifest.webmanifest'),'utf8')),sw=readFileSync(join(root,'mobile-sw.js'),'utf8');assert.equal(manifest.start_url,'/mobile/');assert.equal(manifest.scope,'/mobile/');assert.equal(manifest.id,'/mobile/');assert.equal(manifest.lang,'pt-BR');assert.ok(manifest.icons.every(i=>i.src.startsWith('/mobile/')));assert.match(sw,/url\.origin!==self\.location\.origin/);assert.match(sw,/cache:'no-store'/);assert.doesNotMatch(sw,/\bcaches\b|setInterval|\bpush\b|\bsync\b/);
});
