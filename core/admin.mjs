import { DatabaseSync } from 'node:sqlite';
import { join } from 'node:path';
import { randomBytes,createHash,createCipheriv,createDecipheriv,timingSafeEqual,scrypt as scryptCB } from 'node:crypto';
import { promisify } from 'node:util';
const scrypt=promisify(scryptCB),COOKIE='__Host-atlas_session',TTL=12*60*60*1000,DERIV='https://api.derivws.com/trading/v1/options/accounts',APP_ID='35aRJAryVAXqX2nZbIJ1J',REPO='Diego2216/ATLAS-DIAGNOSTICOS',GITHUB='https://api.github.com/repos/'+REPO;
const hex=n=>randomBytes(n).toString('hex'),digest=x=>createHash('sha256').update(x).digest('hex');
const options={N:32768,r:8,p:1,maxmem:64*1024*1024};
function parseHash(v){const m=/^scrypt-v1:([a-f0-9]{32}):([a-f0-9]{128})$/.exec(v??'');if(!m)throw Error('Invalid admin password hash');return{salt:Buffer.from(m[1],'hex'),hash:Buffer.from(m[2],'hex')}}
export async function passwordHash(p){if(typeof p!=='string'||p.length<12||p.length>256)throw Error('Password must contain 12–256 characters');const salt=randomBytes(16),hash=await scrypt(p,salt,64,options);return 'scrypt-v1:'+salt.toString('hex')+':'+hash.toString('hex')}
export async function verifyPassword(p,h){if(typeof p!=='string'||p.length>256||p.length<12)return false;const x=parseHash(h),candidate=await scrypt(p,x.salt,64,options);return timingSafeEqual(candidate,x.hash)}
export function seal(key,name,value){if(!Buffer.isBuffer(key)||key.length!==32||!['deriv','github'].includes(name)||typeof value!=='string'||value.length>512)throw Error('Invalid vault input');const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key,iv);c.setAAD(Buffer.from('atlas-core-vault-v1:'+name));return JSON.stringify({iv:iv.toString('hex'),tag:null,cipher:null,...(()=>{const cipher=Buffer.concat([c.update(value,'utf8'),c.final()]);return{tag:c.getAuthTag().toString('hex'),cipher:cipher.toString('hex')}})()})}
export function unseal(key,name,raw){const x=JSON.parse(raw);if(!/^[a-f0-9]{24}$/.test(x.iv)||!/^[a-f0-9]{32}$/.test(x.tag)||typeof x.cipher!=='string'||!/^(?:[a-f0-9]{2}){1,512}$/.test(x.cipher))throw Error('Invalid vault record');const d=createDecipheriv('aes-256-gcm',key,Buffer.from(x.iv,'hex'));d.setAAD(Buffer.from('atlas-core-vault-v1:'+name));d.setAuthTag(Buffer.from(x.tag,'hex'));return Buffer.concat([d.update(Buffer.from(x.cipher,'hex')),d.final()]).toString('utf8')}
const validDeriv=v=>typeof v==='string'&&/^pat_[A-Za-z0-9_-]{10,512}$/.test(v);
const validGithub=v=>typeof v==='string'&&/^github_pat_[A-Za-z0-9_]{10,512}$/.test(v);
function headers(token,github=false){return github?{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json','X-GitHub-Api-Version':'2022-11-28'}:{Authorization:'Bearer '+token,'Deriv-App-ID':APP_ID,Accept:'application/json'}}
async function request(url,token,github,signal,method='GET',body){const res=await fetch(url,{method,headers:headers(token,github),body:body===undefined?undefined:JSON.stringify(body),redirect:'error',cache:'no-store',signal:AbortSignal.any([signal,AbortSignal.timeout(12000)])});if(!res.ok)throw Error(github?'GitHub authorization or API failure':'Deriv authorization or API failure');return res.json()}
function privateRepo(p){return p?.private===true&&p.visibility==='private'&&p.has_issues===true&&p.full_name?.toLowerCase()===REPO.toLowerCase()}
function demoBalances(p){if(!Array.isArray(p?.data))throw Error('Invalid Deriv response');return p.data.filter(x=>x?.account_type==='demo'&&x.status==='active'&&typeof x.account_id==='string'&&/^DOT[0-9]+$/.test(x.account_id)).map(x=>({account:'••••'+x.account_id.slice(-4),currency:typeof x.currency==='string'&&/^[A-Z]{3}$/.test(x.currency)?x.currency:null,balance:(typeof x.balance==='number'||typeof x.balance==='string'&&x.balance.trim()!=='')&&Number.isFinite(Number(x.balance))?Number(x.balance):null}))}
function cookies(req){const parts=(req.headers.cookie??'').split(';').map(s=>s.trim()).filter(s=>s.startsWith(COOKIE+'='));return parts.length===1?parts[0].slice(COOKIE.length+1):''}
function setCookie(res,value,age){res.setHeader('Set-Cookie',COOKIE+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age)}
async function body(req){if(!/^application\/json(?:\s*;.*)?$/i.test(req.headers['content-type']??''))throw Error('JSON required');const chunks=[];let bytes=0;for await(const x of req){bytes+=x.length;if(bytes>4096){req.destroy();throw Error('Request too large')}chunks.push(x)}const p=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!p||typeof p!=='object'||Array.isArray(p))throw Error('Invalid JSON');return p}
const PAGE=`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ATLAS Core · Administração</title><style>body{background:#010504;color:#e8fff5;font:16px system-ui;max-width:760px;margin:40px auto;padding:0 16px}section{border:1px solid #214238;border-radius:12px;background:#081710;padding:20px;margin:14px 0}h1,h2{color:#20e7a0}label{display:block;margin:12px 0}input:not([type=checkbox]){display:block;width:100%;box-sizing:border-box;padding:12px;margin-top:5px;background:#010504;color:#e8fff5;border:1px solid #52756f;border-radius:6px}button{padding:11px 18px;background:#20e7a0;color:#010504;border:0;border-radius:7px;font-weight:700;margin:6px 4px 6px 0}pre{white-space:pre-wrap;overflow-wrap:anywhere}small{color:#a6c5b9}</style><h1>ATLAS CORE</h1><p>Administração privada · dados públicos e consulta DEMO · execução desabilitada</p><section id="login"><h2>Login</h2><form id="loginForm"><label>Senha de administração<input type="password" id="password" autocomplete="current-password" required></label><button>Entrar</button></form></section><section id="settings" hidden><h2>Credenciais do servidor</h2><form id="credentials"><label>PAT Deriv (opcional)<input id="deriv" type="password" autocomplete="off"></label><label>Token GitHub privado (opcional)<input id="github" type="password" autocomplete="off"></label><label><input type="checkbox" id="consent"> Autorizo envio recorrente de diagnósticos públicos do Core ao repositório privado ATLAS-DIAGNOSTICOS.</label><button>Validar e salvar</button></form><small>Campos vazios preservam credenciais existentes. Nenhum token será exibido. Nenhuma compra será realizada pelo Core.</small><p><button id="refresh">Atualizar status</button><button id="forget">Remover credenciais</button><button id="logout">Sair</button></p><pre id="status"></pre></section><p id="message" role="status"></p><script src="/admin/app.js" defer></script></html>`;
const SCRIPT=`'use strict';
const $=id=>document.getElementById(id);let csrf='';
async function req(path,method='GET',payload){const r=await fetch('/admin/'+path,{method,credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json','X-ATLAS-CSRF':csrf},body:payload===undefined?undefined:JSON.stringify(payload)});const x=await r.json();if(!r.ok)throw Error(x.error??'Solicitação recusada');return x}
function message(t){$('message').textContent=t}
async function status(){try{const x=await req('status');csrf=x.csrf;$('login').hidden=true;$('settings').hidden=false;$('status').textContent=JSON.stringify(x.status,null,2)}catch{csrf='';$('login').hidden=false;$('settings').hidden=true}}
$('loginForm').onsubmit=async e=>{e.preventDefault();const p=$('password').value;$('password').value='';try{await req('login','POST',{password:p});message('Autenticado.');await status()}catch{message('Login recusado ou temporariamente limitado.')}};
$('credentials').onsubmit=async e=>{e.preventDefault();const v={deriv:$('deriv').value.trim(),github:$('github').value.trim(),githubConsent:$('consent').checked};$('deriv').value='';$('github').value='';$('consent').checked=false;try{await req('credentials','POST',v);message('Credenciais validadas e salvas.');await status()}catch{message('Não foi possível validar e salvar. Confira as permissões.')}};
$('refresh').onclick=status;$('forget').onclick=async()=>{if(!confirm('Remover as credenciais do servidor e interromper as integrações?'))return;try{await req('credentials','DELETE');message('Credenciais removidas.');await status()}catch{message('Não foi possível remover.')}};
$('logout').onclick=async()=>{try{await req('logout','POST');csrf='';await status()}catch{message('Não foi possível encerrar a sessão.')}};status();`;
export function createAdmin({dir,env,snapshot}){
 const values=[env.ATLAS_ADMIN_ORIGIN,env.ATLAS_ADMIN_PASSWORD_HASH,env.ATLAS_VAULT_MASTER_KEY];
 if(values.every(x=>!x))return null;
 if(values.some(x=>!x))throw Error('Incomplete admin configuration');
 const origin=new URL(values[0]);if(origin.protocol!=='https:'||origin.origin!==values[0]||origin.username||origin.password)throw Error('ATLAS_ADMIN_ORIGIN must be an exact HTTPS origin');
 parseHash(values[1]);if(!/^[a-fA-F0-9]{64}$/.test(values[2]))throw Error('Vault master key must contain 64 hexadecimal characters');const master=Buffer.from(values[2],'hex');
 const db=new DatabaseSync(join(dir,'atlas-admin.sqlite'));db.exec("PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,csrf TEXT NOT NULL,expires INTEGER NOT NULL); CREATE TABLE IF NOT EXISTS vault(name TEXT PRIMARY KEY,sealed TEXT NOT NULL,updated INTEGER NOT NULL); CREATE TABLE IF NOT EXISTS meta(key TEXT PRIMARY KEY,value TEXT NOT NULL);");
 const get=name=>db.prepare('SELECT sealed,updated FROM vault WHERE name=?').get(name),getMeta=k=>db.prepare('SELECT value FROM meta WHERE key=?').get(k)?.value??null,putMeta=(k,v)=>db.prepare('INSERT OR REPLACE INTO meta VALUES(?,?)').run(k,String(v));
 const install=getMeta('installation')??hex(12);putMeta('installation',install);
 let attempts=[],loginBusy=false,closed=false,cycle=null,epoch=0,lastCycle=0,settingsBusy=false,integrations={deriv:{state:'not_configured'},github:{state:'not_configured'}};
 const secret=name=>{const x=get(name);return x?unseal(master,name,x.sealed):null};
 function auth(req){const raw=cookies(req);if(!/^[a-f0-9]{64}$/.test(raw))return null;const x=db.prepare('SELECT token,csrf,expires FROM sessions WHERE token=?').get(digest(raw));return x&&x.expires>Date.now()?x:null}
 function originOK(req){return req.headers.origin===origin.origin}
 function reply(res,code,obj){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"});res.end(JSON.stringify(obj))}
 function staticReply(res,type,value){res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"});res.end(value)}
 function invalidate(){epoch++;cycle?.abort();cycle=null;lastCycle=0;integrations={deriv:{state:get('deriv')?'pending':'not_configured'},github:{state:get('github')?'pending':'not_configured'}}}
 async function tick(){
  if(closed||cycle||settingsBusy||Date.now()-lastCycle<60000)return;
  const g=epoch,active=new AbortController();cycle=active;lastCycle=Date.now();const current=()=>!closed&&g===epoch&&cycle===active&&!active.signal.aborted;
  try{
   const d=secret('deriv');if(d){try{const accounts=demoBalances(await request(DERIV,d,false,active.signal));if(current())integrations.deriv={state:accounts.length?'connected':'no_demo',checkedAt:Date.now(),accounts}}catch{if(current())integrations.deriv={state:'unavailable',checkedAt:Date.now()}}}
   if(!current())return;const token=secret('github');if(token){try{
    if(!privateRepo(await request(GITHUB,token,true,active.signal)))throw Error('Private destination required');if(!current())return;
    const title='ATLAS CORE diagnóstico '+install;let number=Number(getMeta('issue')??0);
    if(number>0&&Number.isSafeInteger(number)){const existing=await request(GITHUB+'/issues/'+number,token,true,active.signal);if(existing?.title!==title||existing.pull_request)throw Error('Issue mismatch')}else{const list=await request(GITHUB+'/issues?state=all&per_page=100',token,true,active.signal);number=Array.isArray(list)?Number(list.find(x=>x.title===title&&!x.pull_request)?.number??0):0}
    if(!current())return;const x=snapshot(),report={schema:'atlas.core.diagnostic.v1',version:'0.6.0-preview',at:new Date().toISOString(),phase:x.phase,rtt:x.rtt,ready:x.ready,markets:x.markets,execution:'disabled'};
    const result=await request(GITHUB+(number>0?'/issues/'+number:'/issues'),token,true,active.signal,number>0?'PATCH':'POST',{title,body:'ATLAS CORE · dados públicos · sem saldo, credenciais ou ordens.\n\n'+String.fromCharCode(96).repeat(3)+'json\n'+JSON.stringify(report,null,2)+'\n'+String.fromCharCode(96).repeat(3)});
    if(current()&&Number.isSafeInteger(result?.number)&&result.number>0){putMeta('issue',result.number);integrations.github={state:'synced',issue:result.number,checkedAt:Date.now()}}else if(current())throw Error('Invalid response');
   }catch{if(current())integrations.github={state:'unavailable',checkedAt:Date.now()}}}
  }catch{if(current())integrations={deriv:{state:'vault_unavailable'},github:{state:'vault_unavailable'}}}
  finally{if(cycle===active)cycle=null}
 }
 async function handle(req,res,u){
  const p=u.pathname,m=req.method;if(p!=='/admin'&&!p.startsWith('/admin/'))return false;
  try{
   if(m==='GET'&&(p==='/admin'||p==='/admin/')){staticReply(res,'text/html; charset=utf-8',PAGE);return true}
   if(m==='GET'&&p==='/admin/app.js'){staticReply(res,'application/javascript; charset=utf-8',SCRIPT);return true}
   if(m!=='GET'&&!originOK(req)){reply(res,403,{error:'origin'});return true}
   if(m==='POST'&&p==='/admin/login'){
    attempts=attempts.filter(t=>Date.now()-t<15*60000);if(loginBusy||attempts.length>=5){reply(res,429,{error:'login_limited'});return true}
    attempts.push(Date.now());loginBusy=true;try{const x=await body(req);if(!await verifyPassword(x.password,values[1])){reply(res,401,{error:'login'});return true}const raw=hex(32),csrf=hex(32),now=Date.now();db.prepare('DELETE FROM sessions WHERE expires<=?').run(now);db.prepare('DELETE FROM sessions WHERE token=?').run(digest(cookies(req)));db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest(raw),csrf,now+TTL);attempts=[];setCookie(res,raw,TTL/1000);reply(res,200,{ok:true});return true}finally{loginBusy=false}
   }
   const s=auth(req);if(!s){reply(res,401,{error:'login_required'});return true}
   if(m!=='GET'&&req.headers['x-atlas-csrf']!==s.csrf){reply(res,403,{error:'csrf'});return true}
   if(m==='GET'&&p==='/admin/status'){const metadata={deriv:!!get('deriv'),github:!!get('github')};reply(res,200,{csrf:s.csrf,status:{credentials:metadata,integrations,core:snapshot(),execution:'disabled'}});return true}
   if(m==='POST'&&p==='/admin/logout'){db.prepare('DELETE FROM sessions WHERE token=?').run(s.token);setCookie(res,'',0);reply(res,200,{ok:true});return true}
   if(m==='DELETE'&&p==='/admin/credentials'){if(settingsBusy){reply(res,409,{error:'settings_busy'});return true}db.exec('DELETE FROM vault');invalidate();reply(res,200,{ok:true});return true}
   if(m==='POST'&&p==='/admin/credentials'){
    if(settingsBusy){reply(res,409,{error:'settings_busy'});return true}settingsBusy=true;const active=new AbortController();
    try{const x=await body(req),d=x.deriv??'',g=x.github??'';if(!d&&!g||d&&!validDeriv(d)||g&&(!validGithub(g)||x.githubConsent!==true)){reply(res,400,{error:'invalid_credentials_or_consent'});return true}
     if(d&&!demoBalances(await request(DERIV,d,false,active.signal)).length)throw Error('No active demo');
     if(g&&!privateRepo(await request(GITHUB,g,true,active.signal)))throw Error('Private destination required');
     if(closed||!auth(req)){reply(res,401,{error:'session_expired'});return true}
     db.exec('BEGIN IMMEDIATE');try{const put=db.prepare('INSERT OR REPLACE INTO vault VALUES(?,?,?)');if(d)put.run('deriv',seal(master,'deriv',d),Date.now());if(g)put.run('github',seal(master,'github',g),Date.now());db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}
     invalidate();reply(res,200,{ok:true});return true
    }finally{active.abort();settingsBusy=false}
   }
   reply(res,404,{error:'not_found'});return true;
  }catch{if(!res.headersSent&&!res.destroyed)reply(res,400,{error:'request_failed'});return true}
 }
 return Object.freeze({handle,tick,close:()=>{closed=true;epoch++;cycle?.abort();db.close();master.fill(0)}})
}
