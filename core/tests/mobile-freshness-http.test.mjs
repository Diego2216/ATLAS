import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {scryptSync} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createLogin} from '../login.mjs';
test('authenticated technical status never returns unverified recent counts',async t=>{
 const now=20000,email='fixture@example.invalid',password='fixture-only-password',salt=Buffer.alloc(16,29);
 const hash=scryptSync(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});
 const env={ATLAS_LOGIN_EMAIL:email,ATLAS_LOGIN_PASSWORD_HASH:'scrypt-v1:'+salt.toString('hex')+':'+hash.toString('hex')};
 const a={market:'A',quality:'fresh',count:2,gaps:0},b={market:'B',quality:'stale',count:1,gaps:0};
 const base={checkedAt:now,execution:'disabled',healthy:true,ready:false,storage:'ephemeral',markets:[a,b]};let observation=base;
 const app=createLogin(env,fileURLToPath(new URL('../../',import.meta.url)),{localPreview:true,now:()=>now,mobileHealth:()=>observation});
 const server=createServer(async(req,res)=>{if(!await app.handle(req,res,new URL(req.url,'http://localhost'))){res.writeHead(404);res.end()}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>new Promise(resolve=>server.close(resolve)));
 const url='http://127.0.0.1:'+server.address().port;
 assert.equal((await fetch(url+'/mobile/status')).status,401);
 const login=await fetch(url+'/auth/login',{method:'POST',headers:{origin:'http://127.0.0.1:8765','content-type':'application/json'},body:JSON.stringify({email,password})});assert.equal(login.status,200);
 const cookie=login.headers.get('set-cookie').split(';')[0];
 async function status(){const r=await fetch(url+'/mobile/status',{headers:{cookie}});assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');const x=await r.json();assert.equal(x.execution,'disabled');assert.equal(x.account.status,'INDISPONÍVEL');return x}
 const good=await status();assert.equal(good.freshMarkets,1);assert.equal(good.coverage.totalMarkets,2);
 for(const changes of [{markets:[a,a]},{healthy:false},{markets:[{quality:'fresh'}]},{markets:[]},{checkedAt:1}]){observation={...base,...changes};const x=await status();assert.equal(x.freshMarkets,null);assert.equal(x.coverage.totalMarkets,null)}
 observation={...base,markets:[b]};assert.equal((await status()).freshMarkets,0);
 const logout=await fetch(url+'/auth/logout',{method:'POST',headers:{origin:'http://127.0.0.1:8765',cookie}});assert.equal(logout.status,200);
 assert.equal((await fetch(url+'/mobile/status',{headers:{cookie}})).status,401);
});
