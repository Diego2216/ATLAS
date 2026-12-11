import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {scryptSync} from 'node:crypto';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createLogin} from '../login.mjs';
test('HTTP candidate quarantines legacy files before and after authentication',async t=>{
 const root=mkdtempSync(join(tmpdir(),'atlas-candidate-http-'));mkdirSync(join(root,'core'));mkdirSync(join(root,'src'));
 writeFileSync(join(root,'core','mobile.html'),'technical fixture');writeFileSync(join(root,'src','legacy.js'),'legacy fixture');
 const salt=Buffer.alloc(16,1),password='fixture-only-password',email='fixture@example.invalid',origin='http://127.0.0.1:8765';
 const hash=scryptSync(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});
 const app=createLogin({ATLAS_LOGIN_EMAIL:email,ATLAS_LOGIN_PASSWORD_HASH:'scrypt-v1:'+salt.toString('hex')+':'+hash.toString('hex')},root,{localPreview:true,mobileHistory:()=>[]});
 const server=createServer(async(req,res)=>{if(!await app.handle(req,res,new URL(req.url,'http://localhost'))){res.writeHead(404);res.end()}});
 server.listen(0,'127.0.0.1');await once(server,'listening');t.after(async()=>{await new Promise(resolve=>server.close(resolve));rmSync(root,{recursive:true,force:true})});
 const base='http://127.0.0.1:'+server.address().port;
 const request=(p,options={})=>fetch(base+p,{redirect:'manual',...options,headers:{connection:'close',...options.headers}});
 for(const p of ['/','/login']){const r=await request(p);assert.equal(r.status,302);assert.equal(r.headers.get('location'),'/mobile/');assert.equal(r.headers.get('cache-control'),'no-store')}
 const mobile=await request('/mobile/');assert.equal(mobile.status,200);assert.equal(await mobile.text(),'technical fixture');
 const bad=await request('/login',{method:'POST'});assert.equal(bad.status,405);assert.equal(bad.headers.get('allow'),'GET');
 const blocked=['/terminal','/terminal?v=063','/terminal/legacy','/src/legacy.js','/src','/login-client.js'];
 for(const p of blocked){const r=await request(p);assert.equal(r.status,410);assert.equal((await r.json()).error,'legacy_surface_suspended')}
 assert.equal((await request('/mobile/queries')).status,401);
 const login=await request('/auth/login',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({email,password})});assert.equal(login.status,200);const cookie=login.headers.get('set-cookie').split(';')[0];
 for(const p of blocked)assert.equal((await request(p,{headers:{cookie}})).status,410);
 const q=await request('/mobile/queries',{headers:{cookie}});assert.equal(q.status,200);assert.equal((await q.json()).accountAccess,false);
 const health=await request('/mobile/status',{headers:{cookie}});assert.equal(health.status,200);assert.equal((await health.json()).execution,'disabled');
 const h=await request('/mobile/history',{headers:{cookie}});assert.equal(h.status,200);assert.equal((await h.json()).available,true);
 assert.equal((await request('/auth/logout',{method:'POST',headers:{cookie,origin}})).status,200);assert.equal((await request('/mobile/queries',{headers:{cookie}})).status,401);
});
