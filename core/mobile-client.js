'use strict';
const $=id=>document.getElementById(id);
let generation=0,expiryTimer=null,busy=false;
const msg=s=>{$('message').textContent=s};
function clear(){generation++;busy=false;clearTimeout(expiryTimer);$('password').value='';$('dashboard').hidden=true;$('auth').hidden=false;$('enter').disabled=false;$('refresh').disabled=false;for(const id of ['health','feed','storage','markets','stamp'])$(id).textContent='—'}
const request=(url,options={})=>fetch(url,{...options,credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000)});
async function refresh(){
 if(busy)return;busy=true;const g=++generation;$('refresh').disabled=true;$('dashboard').hidden=true;$('auth').hidden=true;msg('Verificando sessão e integridade…');
 try{const auth=await request('/auth/status');if(!auth.ok)throw Error('session');const a=await auth.json();if(a.ok!==true||!Number.isSafeInteger(a.expires)||a.expires<=Date.now())throw Error('session');const r=await request('/mobile/status');if(!r.ok)throw Error('status');const x=await r.json();if(g!==generation)return;if(x.schema!=='atlas.mobile.health.v1'||x.execution!=='disabled')throw Error('status');$('health').textContent=x.health;$('feed').textContent=x.feed;$('storage').textContent=x.storage;$('markets').textContent=x.freshMarkets??'—';$('stamp').textContent='Última observação: '+(x.checkedAt?new Date(x.checkedAt).toLocaleString('pt-BR'):'não confirmada');$('dashboard').hidden=false;msg('Sessão confirmada.');clearTimeout(expiryTimer);expiryTimer=setTimeout(()=>{clear();msg('Sessão expirada. Entre novamente.')},Math.max(0,a.expires-Date.now()))}
 catch{if(g===generation){clear();msg('Sessão ou serviço não confirmado. Entre novamente ou tente mais tarde.')}}
 finally{if(g===generation){busy=false;$('refresh').disabled=false}}
}
$('login').addEventListener('submit',async e=>{e.preventDefault();if(busy)return;busy=true;const g=++generation;let password=$('password').value;const email=$('email').value.trim();$('password').value='';$('enter').disabled=true;msg('Autenticando…');try{const r=await request('/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});if(g!==generation)return;if(!r.ok)throw Error(r.status===429?'limit':'login');busy=false;await refresh()}catch(e){if(g===generation){clear();msg(e.message==='limit'?'Muitas tentativas. Aguarde antes de tentar novamente.':'Acesso não confirmado.')}}finally{password='';if(g===generation){busy=false;$('enter').disabled=false}}});
$('refresh').onclick=refresh;
$('logout').onclick=async()=>{clear();const g=generation;$('enter').disabled=true;try{const r=await request('/auth/logout',{method:'POST'});if(g===generation)msg(r.ok?'Sessão encerrada.':'Bloqueado localmente; revogação não confirmada.')}catch{if(g===generation)msg('Bloqueado localmente; revogação não confirmada.')}finally{if(g===generation)$('enter').disabled=false}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();msg('Sessão oculta; aguarde nova verificação.')}else void refresh()});
window.addEventListener('pagehide',clear);
window.addEventListener('pageshow',e=>{if(e.persisted)void refresh()});
if('serviceWorker' in navigator&&window.isSecureContext)navigator.serviceWorker.register('/mobile/sw.js',{scope:'/mobile/'}).catch(()=>{});
void refresh();
