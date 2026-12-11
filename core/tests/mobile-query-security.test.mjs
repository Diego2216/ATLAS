import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {scryptSync} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createLogin} from '../login.mjs';
const password='fixture-only-password',email='fixture@example.invalid',salt=Buffer.alloc(16,9);
const hash=scryptSync(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});
const env={ATLAS_LOGIN_EMAIL:email,ATLAS_LOGIN_PASSWORD_HASH:'scrypt-v1:'+salt.toString('hex')+':'+hash.toString('hex')};
async function fixture(t){
 const counts={status:0,history:0,stop:0};
 const app=createLogin(env,fileURLToPath(new URL('../../',import.meta.url)),{localPreview:true,mobileHealth:()=>{counts.status++;return null},mobileHistory:()=>{counts.history++;return []},mobileStop:()=>{counts.stop++;return {persisted:true,stopConfirmed:false}}});
 const server=createServer(async(req,res)=>{if(!await app.handle(req,res,new URL(req.url,'http://localhost'))){res.writeHead(404);res.end()}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base='http://127.0.0.1:'+server.address().port,origin='http://127.0.0.1:8765';
 const call=(path,{method='GET',cookie='',body,from=origin}={})=>fetch(base+path,{method,headers:{origin:from,cookie,'content-type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
 async function login(cookie=''){const r=await call('/auth/login',{method:'POST',cookie,body:{email,password}});assert.equal(r.status,200);return r.headers.get('set-cookie').split(';')[0]}
 return {call,login,counts};
}
test('all technical read routes reject methods and parameters without invoking sources',async t=>{
 const f=await fixture(t),cookie=await f.login();
 for(const path of ['/mobile/queries','/mobile/status','/mobile/history']){
  const method=await f.call(path,{method:'POST',cookie,body:{}});assert.equal(method.status,405);assert.equal(method.headers.get('allow'),'GET');
  assert.equal((await f.call(path+'?unexpected=1',{cookie})).status,400);
 }
 assert.deepEqual(f.counts,{status:0,history:0,stop:0});
 assert.equal((await f.call('/mobile/status',{cookie})).status,200);
 assert.equal((await f.call('/mobile/history',{cookie})).status,200);
 assert.deepEqual(f.counts,{status:1,history:1,stop:0});
});
test('stop route rejects invalid requests and reports unconfirmed stop as unavailable',async t=>{
 const f=await fixture(t),cookie=await f.login(),body={action:'pause',confirm:true};
 assert.equal((await f.call('/mobile/control?unexpected=1',{method:'POST',cookie,body})).status,400);
 assert.equal((await f.call('/mobile/control',{method:'POST',cookie,body:{...body,extra:true}})).status,400);
 assert.equal((await f.call('/mobile/control',{method:'POST',cookie,body:{action:'resume',confirm:true}})).status,400);
 assert.equal((await f.call('/mobile/control',{method:'POST',cookie,body,from:'https://example.invalid'})).status,403);
 assert.equal(f.counts.stop,0);
 const response=await f.call('/mobile/control',{method:'POST',cookie,body});assert.equal(response.status,503);assert.equal((await response.json()).control.stopConfirmed,false);assert.equal(f.counts.stop,1);
});
test('session rotation, duplicate cookie rejection and logout revocation',async t=>{
 const f=await fixture(t),first=await f.login(),second=await f.login(first);assert.notEqual(first,second);
 assert.equal((await f.call('/mobile/queries',{cookie:first})).status,401);
 assert.equal((await f.call('/mobile/queries',{cookie:second+'; '+second})).status,401);
 const ok=await f.call('/mobile/queries',{cookie:second});assert.equal(ok.status,200);assert.equal(ok.headers.get('cache-control'),'no-store');
 assert.equal((await f.call('/auth/logout',{method:'POST',cookie:second,from:'https://example.invalid'})).status,403);
 const out=await f.call('/auth/logout',{method:'POST',cookie:second});assert.equal(out.status,200);assert.match(out.headers.get('set-cookie'),/Max-Age=0/);
 assert.equal((await f.call('/mobile/history',{cookie:second})).status,401);assert.equal(f.counts.history,0);
});
