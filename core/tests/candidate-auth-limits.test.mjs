import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {scryptSync} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createLogin} from '../login.mjs';
const email='fixture@example.invalid',password='fixture-only-password',salt=Buffer.alloc(16,20),origin='http://127.0.0.1:8765';
const hash=scryptSync(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});
const env={ATLAS_LOGIN_EMAIL:email,ATLAS_LOGIN_PASSWORD_HASH:'scrypt-v1:'+salt.toString('hex')+':'+hash.toString('hex')};
async function fixture(t){
 let now=Date.now();const app=createLogin(env,fileURLToPath(new URL('../../',import.meta.url)),{localPreview:true,now:()=>now});
 const server=createServer(async(req,res)=>{if(!await app.handle(req,res,new URL(req.url,'http://localhost'))){res.writeHead(404);res.end()}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base='http://127.0.0.1:'+server.address().port;
 const login=(body={email,password},from=origin)=>fetch(base+'/auth/login',{method:'POST',headers:{origin:from,'content-type':'application/json',connection:'close'},body:JSON.stringify(body),signal:AbortSignal.timeout(5000)});
 const status=cookie=>fetch(base+'/auth/status',{headers:{cookie,connection:'close'},signal:AbortSignal.timeout(5000)});
 return {login,status,advance:ms=>{now+=ms}};
}
test('login attempts are limited and expire at the configured window',async t=>{
 const f=await fixture(t);assert.equal((await f.login({email,password},'https://example.invalid')).status,403);
 for(let i=0;i<5;i++){const r=await f.login({email,password:'invalid-fixture-password'});assert.equal(r.status,401);assert.equal(r.headers.get('set-cookie'),null)}
 const denied=await f.login();assert.equal(denied.status,429);assert.equal(denied.headers.get('set-cookie'),null);
 f.advance(15*60000-1);assert.equal((await f.login()).status,429);
 f.advance(1);assert.equal((await f.login()).status,200);
});
test('session cap evicts oldest session and keeps technical access private',async t=>{
 const f=await fixture(t),cookies=[];
 for(let i=0;i<17;i++){const r=await f.login();assert.equal(r.status,200);const raw=r.headers.get('set-cookie');assert.match(raw,/Path=\/; Secure; HttpOnly; SameSite=Strict; Max-Age=28800/);cookies.push(raw.split(';')[0])}
 assert.equal(new Set(cookies).size,17);assert.equal((await f.status(cookies[0])).status,401);
 for(const cookie of cookies.slice(1)){const r=await f.status(cookie);assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store')}
 f.advance(8*60*60000);assert.equal((await f.status(cookies[16])).status,401);
});
