import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer as createHttpsServer,request as httpsRequest} from 'node:https';
import {request as httpRequest} from 'node:http';
import {createServer as probeServer} from 'node:net';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {scryptSync} from 'node:crypto';
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
import {DatabaseSync} from 'node:sqlite';
const serverPath=fileURLToPath(new URL('../server.mjs',import.meta.url));
const openssl=spawnSync('openssl',['version'],{encoding:'utf8',timeout:5000});
test('isolated TLS proxy preserves technical session and quarantine',{timeout:25000,skip:openssl.status!==0?'OpenSSL required for ephemeral test certificate':false},async t=>{
 const root=mkdtempSync(join(tmpdir(),'atlas-tls-fixture-')),dir=join(root,'data'),keyPath=join(root,'key.pem'),certPath=join(root,'cert.pem'),guard=join(root,'guard.cjs');mkdirSync(dir,{mode:0o700});
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const cert=spawnSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=localhost','-addext','subjectAltName=DNS:localhost,IP:127.0.0.1','-keyout',keyPath,'-out',certPath],{encoding:'utf8',timeout:10000});assert.equal(cert.status,0,cert.stderr);
 const probe=probeServer();probe.listen(0,'127.0.0.1');await once(probe,'listening');const port=probe.address().port;await new Promise(resolve=>probe.close(resolve));
 const email='fixture@example.invalid',password='fixture-only-password',salt=Buffer.alloc(16,22),hash=scryptSync(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});
 const origin='https://atlas-core-preview.onrender.com';
 writeFileSync(guard,"const deny=()=>{console.error('ATLAS_TEST_OUTBOUND_ATTEMPT');process.exit(91)};require('node:net').Socket.prototype.connect=deny;globalThis.WebSocket=class{constructor(){deny()}};globalThis.fetch=deny;",{mode:0o600});
 const child=spawn(process.execPath,['--experimental-sqlite','--require',guard,serverPath],{env:{PATH:process.env.PATH??'',HOST:'127.0.0.1',PORT:String(port),ATLAS_DATA_DIR:dir,ATLAS_CORE_READ_KEY:'fixture-read-key-only-'.repeat(2),ATLAS_EPHEMERAL_PREVIEW:'0',ATLAS_LOGIN_EMAIL:email,ATLAS_LOGIN_PASSWORD_HASH:'scrypt-v1:'+salt.toString('hex')+':'+hash.toString('hex')},stdio:['ignore','pipe','pipe']});
 const exited=once(child,'exit');let log='';child.stdout.on('data',b=>{log+=b});child.stderr.on('data',b=>{log+=b});
 t.after(async()=>{if(child.exitCode===null&&child.signalCode===null){child.kill('SIGKILL');await exited}});
 for(let i=0;i<80&&!log.includes('collection starts paused');i++){assert.equal(child.exitCode,null,log);await delay(50)}assert.match(log,/collection starts paused/);
 const ca=readFileSync(certPath),proxy=createHttpsServer({key:readFileSync(keyPath),cert:ca,minVersion:'TLSv1.2'},(req,res)=>{
  const upstream=httpRequest({hostname:'127.0.0.1',port,path:req.url,method:req.method,headers:{...req.headers,connection:'close'}},r=>{res.writeHead(r.statusCode,r.headers);r.pipe(res)});
  upstream.on('error',()=>{if(!res.headersSent)res.writeHead(502);res.end()});req.pipe(upstream);
 });
 proxy.listen(0,'127.0.0.1');await once(proxy,'listening');t.after(()=>new Promise(resolve=>proxy.close(resolve)));
 const tlsPort=proxy.address().port;
 function call(path,{method='GET',cookie='',body,trust=true,from=origin,servername='localhost'}={}){return new Promise((resolve,reject)=>{
  const data=body===undefined?undefined:JSON.stringify(body);
  const req=httpsRequest({hostname:'127.0.0.1',port:tlsPort,servername,path,method,...(trust?{ca}:{}),rejectUnauthorized:true,headers:{origin:from,cookie,connection:'close',...(data?{'content-type':'application/json','content-length':Buffer.byteLength(data)}:{})}},r=>{const chunks=[];const protocol=r.socket.getProtocol();r.on('data',b=>chunks.push(b));r.on('end',()=>resolve({status:r.statusCode,headers:r.headers,body:Buffer.concat(chunks).toString('utf8'),protocol}))});
  req.on('error',reject);req.setTimeout(5000,()=>req.destroy(Error('request timeout')));req.end(data);
 })}
 await assert.rejects(call('/healthz',{trust:false}),e=>['DEPTH_ZERO_SELF_SIGNED_CERT','SELF_SIGNED_CERT_IN_CHAIN','UNABLE_TO_VERIFY_LEAF_SIGNATURE'].includes(e.code));
 await assert.rejects(call('/healthz',{servername:'wrong.invalid'}),e=>e.code==='ERR_TLS_CERT_ALTNAME_INVALID');
 const health=await call('/healthz');assert.equal(health.status,200);assert.match(health.protocol,/^TLSv1\.[23]$/);assert.equal(JSON.parse(health.body).operationalReady,false);
 assert.equal((await call('/mobile/status')).status,401);
 const login=await call('/auth/login',{method:'POST',body:{email,password}});assert.equal(login.status,200);const raw=login.headers['set-cookie'][0];assert.match(raw,/^__Host-atlas_login=/);assert.match(raw,/Path=\/; Secure; HttpOnly; SameSite=Strict; Max-Age=28800/);assert.doesNotMatch(raw,/Domain=/i);const cookie=raw.split(';')[0];
 const q=await call('/mobile/queries',{cookie});assert.equal(q.status,200);assert.equal(q.headers['cache-control'],'no-store');assert.equal(JSON.parse(q.body).accountAccess,false);
 assert.equal((await call('/terminal',{cookie})).status,410);
 assert.equal((await call('/auth/logout',{method:'POST',cookie,from:'https://example.invalid'})).status,403);
 const logout=await call('/auth/logout',{method:'POST',cookie});assert.equal(logout.status,200);assert.match(logout.headers['set-cookie'][0],/Max-Age=0/);assert.equal((await call('/mobile/status',{cookie})).status,401);
 child.kill('SIGTERM');const [code,signal]=await exited;assert.equal(code,0,log);assert.equal(signal,null);assert.doesNotMatch(log,/ATLAS_TEST_OUTBOUND_ATTEMPT/);
 const db=new DatabaseSync(join(dir,'atlas.sqlite'),{readOnly:true});try{assert.equal(db.prepare('SELECT count(*) AS n FROM ticks').get().n,0)}finally{db.close()}
});
