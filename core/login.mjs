import { randomBytes,createHash,timingSafeEqual,scrypt as scryptCB } from 'node:crypto';
import { promisify } from 'node:util';
import { readFileSync,existsSync } from 'node:fs';
import { join } from 'node:path';
import { projectMobileHealth } from './mobile-status.mjs';
import { projectMobileHistory } from './mobile-history.mjs';
const scrypt=promisify(scryptCB),productionOrigin='https://atlas-core-preview.onrender.com',cookie='__Host-atlas_login',TTL=8*60*60*1000;
const hash=x=>createHash('sha256').update(x).digest('hex');
function parse(v){const m=/^scrypt-v1:([a-f0-9]{32}):([a-f0-9]{128})$/.exec(v??'');if(!m)throw Error('Invalid ATLAS login password hash');return{salt:Buffer.from(m[1],'hex'),hash:Buffer.from(m[2],'hex')}}
async function verify(p,h){if(typeof p!=='string'||p.length<12||p.length>256)return false;const x=await scrypt(p,h.salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});return timingSafeEqual(x,h.hash)}
function token(req){const a=(req.headers.cookie??'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(cookie+'='));return a.length===1?a[0].slice(cookie.length+1):''}
function setCookie(res,value,age){res.setHeader('Set-Cookie',cookie+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age)}
function send(res,code,body,type='application/json; charset=utf-8',csp="default-src 'none'; frame-ancestors 'none'"){res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':csp,'Permissions-Policy':'camera=(), microphone=(), geolocation=()'});res.end(typeof body==='string'||Buffer.isBuffer(body)?body:JSON.stringify(body))}
async function body(req){if(!/^application\/json(?:\s*;.*)?$/i.test(req.headers['content-type']??''))throw Error('JSON required');const parts=[];let n=0;for await(const x of req){n+=x.length;if(n>4096){req.destroy();throw Error('Request too large')}parts.push(x)}return JSON.parse(Buffer.concat(parts).toString('utf8'))}
const shellCSP="default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; frame-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'";
const terminalCSP="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https: blob:; font-src 'self' data: https:; connect-src 'self' https://api.derivws.com wss://api.derivws.com https://api.github.com https://atlas-core-preview.onrender.com; frame-ancestors 'self'; object-src 'none'; form-action 'self'; base-uri 'self'";
export function createLogin(env,root,{now=Date.now,localPreview=false,mobileHealth=()=>null,mobileHistory=()=>null,mobileControl=()=>null,mobileStop=null,mobileRecovery=()=>null}={}){
 const origin=localPreview===true?'http://127.0.0.1:8765':productionOrigin;
 const terminalPolicy=localPreview===true?"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'self'; object-src 'none'; form-action 'self'; base-uri 'self'":terminalCSP;
 if(!env.ATLAS_LOGIN_EMAIL&&!env.ATLAS_LOGIN_PASSWORD_HASH)return null;
 if(typeof env.ATLAS_LOGIN_EMAIL!=='string'||!/^\S+@\S+\.\S+$/.test(env.ATLAS_LOGIN_EMAIL)||env.ATLAS_LOGIN_EMAIL.length>254)throw Error('Invalid ATLAS login email');
 const ph=parse(env.ATLAS_LOGIN_PASSWORD_HASH),email=env.ATLAS_LOGIN_EMAIL.toLowerCase(),sessions=new Map();let attempts=[],busy=false;
 const shell=readFileSync(join(root,'core/login.html')),script=readFileSync(join(root,'core/login-client.js')),terminal=readFileSync(join(root,'core/terminal.html'));
 const mobileAssets=new Map([['/mobile/',['mobile.html','text/html; charset=utf-8']],['/mobile/client.js',['mobile-client.js','application/javascript; charset=utf-8']],['/mobile/manifest.webmanifest',['mobile-manifest.webmanifest','application/manifest+json']],['/mobile/icon.svg',['mobile-icon.svg','image/svg+xml']],['/mobile/sw.js',['mobile-sw.js','application/javascript; charset=utf-8']]]);
 const mobileCSP="default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src 'self'; manifest-src 'self'; worker-src 'self'; connect-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'";
 function clean(){const t=now();for(const [k,v] of sessions)if(v<=t)sessions.delete(k);attempts=attempts.filter(a=>t-a<15*60000)}
 function auth(req){clean();const t=token(req);return /^[a-f0-9]{64}$/.test(t)?sessions.get(hash(t))??null:null}
 async function handle(req,res,u){
 const p=u.pathname,m=req.method;
 if(!['/','/login','/login-client.js','/terminal','/auth/login','/auth/logout','/auth/status','/progresso','/progress.js'].includes(p)&&!p.startsWith('/src/')&&!mobileAssets.has(p)&&p!=='/mobile/status'&&p!=='/mobile/history'&&p!=='/mobile/control'&&p!=='/mobile/queries')return false;
 try{
 if(m==='GET'&&mobileAssets.has(p)){const [name,type]=mobileAssets.get(p);send(res,200,readFileSync(join(root,'core',name)),type,p==='/mobile/'?mobileCSP:undefined);return true}
 if(m==='GET'&&p==='/progresso'){send(res,200,readFileSync(join(root,'core/progress.html')),'text/html; charset=utf-8',"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src "+(localPreview===true?"'none'":"https://api.github.com")+"; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");return true}
 if(m==='GET'&&p==='/progress.js'){send(res,200,readFileSync(join(root,'core/progress.js')),'application/javascript; charset=utf-8');return true}
 if(m==='GET'&&(p==='/'||p==='/login')){send(res,200,shell,'text/html; charset=utf-8',shellCSP);return true}
 if(m==='GET'&&p==='/login-client.js'){send(res,200,script,'application/javascript; charset=utf-8');return true}
 if(m==='POST'&&p==='/auth/login'){
  if(req.headers.origin!==origin){send(res,403,{error:'origin'});return true}clean();if(busy||attempts.length>=5){send(res,429,{error:'limited'});return true}busy=true;attempts.push(now());try{const x=await body(req);const ok=await verify(x?.password,ph);if(!ok||typeof x?.email!=='string'||x.email.trim().toLowerCase()!==email){send(res,401,{error:'login'});return true}const old=token(req);if(old)sessions.delete(hash(old));const raw=randomBytes(32).toString('hex'),expires=now()+TTL;sessions.set(hash(raw),expires);while(sessions.size>16)sessions.delete(sessions.keys().next().value);attempts=[];setCookie(res,raw,TTL/1000);send(res,200,{ok:true,expires});return true}finally{busy=false}
 }
 if(m==='POST'&&p==='/auth/logout'){if(req.headers.origin!==origin){send(res,403,{error:'origin'});return true}const t=token(req);if(t)sessions.delete(hash(t));setCookie(res,'',0);send(res,200,{ok:true});return true}
 const expires=auth(req);
 if(!expires){if(token(req))setCookie(res,'',0);send(res,401,{error:'login_required'});return true}
 if(['/mobile/queries','/mobile/status','/mobile/history'].includes(p)){
  if(m!=='GET'){res.setHeader('Allow','GET');send(res,405,{error:'method'});return true}
  if(u.search){send(res,400,{error:'invalid_query'});return true}
 }
 if(p==='/mobile/control'&&u.search){send(res,400,{error:'invalid_query'});return true}
 if(p==='/mobile/queries'){
  send(res,200,{schema:'atlas.mobile.queries.v1',execution:'disabled',queries:[{id:'health',path:'/mobile/status'},{id:'history',path:'/mobile/history'}],accountAccess:false});return true
 }
 if(m==='GET'&&p==='/mobile/status'){send(res,200,{...projectMobileHealth(mobileHealth(),now()),control:mobileControl(),recovery:mobileRecovery()});return true}
 if(p==='/mobile/control'){
  if(m!=='POST'){res.setHeader('Allow','POST');send(res,405,{error:'method'});return true}
  if(req.headers.origin!==origin){send(res,403,{error:'origin'});return true}
  if(typeof mobileStop!=='function'){send(res,503,{error:'unavailable'});return true}
  const x=await body(req);
  if(!auth(req)){send(res,401,{error:'login_required'});return true}
  if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).length!==2||!Object.hasOwn(x,'action')||!Object.hasOwn(x,'confirm')||!['pause','emergency'].includes(x.action)||x.confirm!==true){send(res,400,{error:'invalid_action'});return true}
  const control=mobileStop(x.action);send(res,control?.persisted===true&&control?.stopConfirmed===true?200:503,{control});return true
 }
 if(m==='GET'&&p==='/mobile/history'){let rows=null;try{rows=mobileHistory()}catch{}send(res,200,projectMobileHistory(rows,now()));return true}
 if(m==='GET'&&p==='/auth/status'){send(res,200,{ok:true,expires});return true}
 if(m==='GET'&&p==='/terminal'){send(res,200,terminal,'text/html; charset=utf-8',terminalPolicy);return true}
 if(m==='GET'&&/^\/src\/[a-zA-Z0-9_-]+\.(?:js|css)$/.test(p)){
 const file=join(root,p.slice(1));if(!existsSync(file)){send(res,404,{error:'not_found'});return true}send(res,200,readFileSync(file),p.endsWith('.css')?'text/css; charset=utf-8':'application/javascript; charset=utf-8');return true}
 send(res,404,{error:'not_found'});return true
 }catch{if(!res.headersSent&&!res.destroyed)send(res,400,{error:'request_failed'});return true}
 }
 return Object.freeze({handle})
}