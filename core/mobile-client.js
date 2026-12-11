'use strict';
const $=id=>document.getElementById(id);
let generation=0,expiryTimer=null,observationTimer=null,busy=false,explicitLogout=false,logoutPending=false;
const msg=s=>{$('message').textContent=s};
const historyLabels=Object.freeze({feed_state:'Estado do feed registrado',tick_rejected:'Registro de dados recusado',discontinuity:'Descontinuidade de dados registrada'});
function clearHistory(){ $('historyEvents').replaceChildren();$('historyStatus').textContent='Não consultado.'; }
function renderHistory(x){
 clearHistory();
 if(x?.schema!=='atlas.mobile.history.v1'||x.execution!=='disabled'||x.available!==true||!Number.isSafeInteger(x.checkedAt)||x.checkedAt<=0||!Array.isArray(x.events)||x.events.length>50){$('historyStatus').textContent='Histórico indisponível.';return}
 const rows=x.events;
 if(rows.some(e=>!e||!Object.hasOwn(historyLabels,e.kind)||!Number.isSafeInteger(e.at)||e.at<=0||e.at>x.checkedAt)){$('historyStatus').textContent='Histórico não confirmado.';return}
 $('historyStatus').textContent=rows.length?rows.length+' registro(s) técnico(s)':'Nenhum evento técnico disponível nesta consulta.';
 const nodes=[...rows].sort((a,b)=>b.at-a.at).map(e=>{const li=document.createElement('li'),label=document.createElement('strong'),time=document.createElement('time');label.textContent=historyLabels[e.kind];time.dateTime=new Date(e.at).toISOString();time.textContent=new Date(e.at).toLocaleString('pt-BR');li.append(label,time);return li});
 $('historyEvents').replaceChildren(...nodes);
}
const noticeLabels=Object.freeze({observation_received:'Observação técnica recebida',temporary_storage:'Armazenamento temporário: dados podem ser descartados',coverage_available:'Cobertura de dados públicos disponível'});
function clearNotices(){ $('noticesList').replaceChildren();$('noticesStatus').textContent='Não consultado.'; }
function renderNotices(x,now=Date.now()){
 clearNotices();
 if(x?.schema!=='atlas.mobile.health.v1'||x.execution!=='disabled'||!Number.isSafeInteger(now)||!Number.isSafeInteger(x.checkedAt)||x.checkedAt<=0||x.checkedAt>now||now-x.checkedAt>15000||!Array.isArray(x.notices)||x.notices.length>3){$('noticesStatus').textContent='Informações não confirmadas nesta consulta.';return}
 const seen=new Set();
 for(const n of x.notices){if(!n||!Object.hasOwn(noticeLabels,n.code)||n.at!==x.checkedAt||seen.has(n.code)){$('noticesStatus').textContent='Informações não confirmadas nesta consulta.';return}seen.add(n.code)}
 $('noticesStatus').textContent=x.notices.length?x.notices.length+' informação(ões) da observação consultada':'Nenhuma informação técnica nesta observação.';
 const nodes=x.notices.map(n=>{const li=document.createElement('li'),label=document.createElement('strong'),time=document.createElement('time');label.textContent=noticeLabels[n.code];time.dateTime=new Date(n.at).toISOString();time.textContent=new Date(n.at).toLocaleString('pt-BR');li.append(label,time);return li});
 $('noticesList').replaceChildren(...nodes);
}
const faultLabels=Object.freeze({
 observation_unverified:'Observação técnica não confirmada',
 core_fault:'Falha técnica informada pelo Core',
 feed_unavailable:'Feed público indisponível na observação',
 feed_unverified:'Disponibilidade do feed não confirmada',
 coverage_unverified:'Cobertura de dados não confirmada',
 data_delayed:'Existem dados com atraso',
 data_stale:'Existem dados desatualizados',
 data_empty:'Existem fontes sem registros',
 storage_unverified:'Armazenamento não confirmado'
});
function clearAlerts(){ $('alertsList').replaceChildren();$('alertsStatus').textContent='Não consultado.'; }
function renderAlerts(x,now=Date.now()){
 clearAlerts();
 const recent=Number.isSafeInteger(x?.checkedAt)&&x.checkedAt>0&&x.checkedAt<=now&&now-x.checkedAt<=15000;
 if(x?.schema!=='atlas.mobile.health.v1'||x.execution!=='disabled'||!recent){$('alertsStatus').textContent='Observação não confirmada ou desatualizada. Atualize o painel.';return}
 if(!Array.isArray(x.alerts)||x.alerts.length>5){$('alertsStatus').textContent='Alertas não confirmados.';return}
 const seen=new Set();
 for(const a of x.alerts){if(!a||!Object.hasOwn(faultLabels,a.code)||a.at!==x.checkedAt||seen.has(a.code)){$('alertsStatus').textContent='Alertas não confirmados.';return}seen.add(a.code)}
 $('alertsStatus').textContent=x.alerts.length?x.alerts.length+' alerta(s) da observação':'Nenhum alerta identificado nesta observação.';
 const nodes=x.alerts.map(a=>{const li=document.createElement('li'),label=document.createElement('strong'),time=document.createElement('time');if(a.code==='core_fault')li.dataset.level='critical';label.textContent=faultLabels[a.code];time.dateTime=new Date(a.at).toISOString();time.textContent=new Date(a.at).toLocaleString('pt-BR');li.append(label,time);return li});
 $('alertsList').replaceChildren(...nodes);
}
function expireObservation(g){
 if(g!==generation)return;
 renderRecovery(null);renderControl(null);
 clearNotices();clearAlerts();
 for(const id of ['health','feed','storage','markets','coverageTotal','coverageDelayed','coverageStale','coverageEmpty','coverageTicks','coverageGaps'])$(id).textContent='—';
 $('noticesStatus').textContent='Observação expirada. Atualize o painel.';
 $('alertsStatus').textContent='Estado técnico desatualizado. Atualize o painel.';
}
function renderControl(c){
 const valid=c?.schema==='atlas.public.collector.control.v1'&&['PAUSED','EMERGENCY'].includes(c.state)&&c.execution==='disabled'&&c.canCollect===false&&c.canResume===false&&typeof c.persisted==='boolean'&&typeof c.stopConfirmed==='boolean'&&typeof c.storageFault==='boolean';
 $('pauseCollector').disabled=!valid||c.state==='EMERGENCY';$('emergencyCollector').disabled=!valid;
 $('controlState').textContent=!valid?'Estado não confirmado.':c.state==='EMERGENCY'?'EMERGÊNCIA TÉCNICA':'PAUSA TÉCNICA';
 $('controlDetail').textContent=!valid?'Atualize para confirmar o estado.':(c.stopConfirmed?'Parada observada no processo.':'Parada não confirmada.')+' '+(c.persisted&&!c.storageFault?'Registro local persistido.':'Persistência não confirmada.')+' Retomada bloqueada.';
}
async function stopCollector(action){
 if(busy||document.hidden||$('dashboard').hidden||!['pause','emergency'].includes(action))return;
 if(!window.confirm(action==='emergency'?'Confirmar emergência da coleta pública? A retomada permanece bloqueada.':'Confirmar pausa da coleta pública?'))return;
 const g=++generation;busy=true;clearTimeout(observationTimer);$('pauseCollector').disabled=true;$('emergencyCollector').disabled=true;
 try{const r=await request('/mobile/control',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,confirm:true})});
  if(g!==generation)return;if(r.status===401||r.status===403){clear();msg('Sessão ou autorização não confirmada.');return}
  const x=await r.json();if(g!==generation||document.hidden)return;expireObservation(g);
  msg(r.ok&&x.control?.persisted===true&&x.control?.stopConfirmed===true?'Parada técnica confirmada pelo servidor.':'Parada ou persistência não confirmada. Atualize o painel.');
 }catch{if(g===generation){renderControl(null);expireObservation(g);msg('Comando não confirmado. Atualize o painel.')}}finally{if(g===generation)busy=false}
}
const recoveryLabels=Object.freeze({clock_unverified:'Relógio não confirmado',control_unverified:'Trava técnica não confirmada',emergency_latched:'Emergência permanece bloqueada',persistence_unverified:'Persistência não confirmada',stop_unverified:'Parada do processo não confirmada',core_unverified:'Integridade do Core não confirmada',durability_unverified:'Durabilidade da hospedagem não comprovada',lifecycle_unverified:'Estado do processo não confirmado',manual_homologation_required:'Homologação humana e técnica obrigatória'});
function renderRecovery(x,now=Date.now()){
 $('recoveryReasons').replaceChildren();
 const valid=x?.schema==='atlas.mobile.recovery.v1'&&x.execution==='disabled'&&x.canRestart===false&&x.canResume===false&&['UNVERIFIED','BLOCKED','REVIEW_REQUIRED'].includes(x.state)&&Number.isSafeInteger(x.checkedAt)&&x.checkedAt>0&&x.checkedAt<=now&&now-x.checkedAt<=15000&&Array.isArray(x.reasons)&&x.reasons.length>0&&x.reasons.length<=9&&new Set(x.reasons).size===x.reasons.length&&x.reasons.every(r=>Object.hasOwn(recoveryLabels,r));
 $('recoveryState').textContent=!valid?'Diagnóstico não confirmado.':x.state==='REVIEW_REQUIRED'?'Revisão necessária — retomada bloqueada.':x.state==='BLOCKED'?'Recuperação bloqueada.':'Diagnóstico não confirmado.';
 if(valid)$('recoveryReasons').replaceChildren(...x.reasons.map(r=>{const li=document.createElement('li');li.textContent=recoveryLabels[r];return li}));
}
const queryCatalog=Object.freeze({health:Object.freeze({path:'/mobile/status',label:'Saúde e integridade do Core'}),history:Object.freeze({path:'/mobile/history',label:'Histórico técnico'})});
function validateQueryCatalog(x){
 if(x?.schema!=='atlas.mobile.queries.v1'||x.execution!=='disabled'||x.accountAccess!==false||!Array.isArray(x.queries)||x.queries.length!==2)return false;
 const seen=new Set();
 for(const q of x.queries){if(!q||typeof q!=='object'||!Object.hasOwn(queryCatalog,q.id)||seen.has(q.id)||q.path!==queryCatalog[q.id].path||Object.keys(q).length!==2)return false;seen.add(q.id)}
 return seen.size===2;
}
function renderQueries(confirmed){
 $('queryList').replaceChildren();
 $('queryStatus').textContent=confirmed?'Consultas técnicas autorizadas nesta sessão.':'Catálogo não confirmado.';
 if(confirmed)$('queryList').replaceChildren(...Object.values(queryCatalog).map(q=>{const li=document.createElement('li');li.textContent=q.label;return li}));
}
function clear(){renderQueries(false);clearHistory();clearNotices();clearAlerts();renderControl(null);renderRecovery(null);clearTimeout(observationTimer);generation++;busy=false;clearTimeout(expiryTimer);$('password').value='';$('dashboard').hidden=true;$('auth').hidden=false;$('enter').disabled=logoutPending;$('refresh').disabled=false;for(const id of ['health','feed','storage','markets','stamp','coverageTotal','coverageDelayed','coverageStale','coverageEmpty','coverageTicks','coverageGaps','accountAvailability','accountReason'])$(id).textContent='—'}
const request=(url,options={})=>fetch(url,{...options,credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000)});
async function refresh(){
 if(busy||explicitLogout||logoutPending)return;busy=true;clearTimeout(observationTimer);const g=++generation;$('refresh').disabled=true;$('dashboard').hidden=true;$('auth').hidden=true;msg('Verificando sessão e integridade…');
 try{const auth=await request('/auth/status');if(!auth.ok)throw Error('session');const a=await auth.json();if(a.ok!==true||!Number.isSafeInteger(a.expires)||a.expires<=Date.now())throw Error('session');const qr=await request('/mobile/queries');if(!qr.ok||!validateQueryCatalog(await qr.json()))throw Error('catalog');if(g!==generation||document.hidden||a.expires<=Date.now())throw Error('session');const [r,hr]=await Promise.all([request('/mobile/status'),request('/mobile/history').catch(()=>null)]);if(!r.ok||hr?.status===401||hr?.status===403)throw Error('status');const x=await r.json();let h=null;if(hr?.ok){try{h=await hr.json()}catch{}}if(g!==generation)return;if(x.schema!=='atlas.mobile.health.v1'||x.execution!=='disabled')throw Error('status');if(a.expires<=Date.now()||document.hidden)throw Error('session');$('health').textContent=x.health;$('feed').textContent=x.feed;$('storage').textContent=x.storage;const count=v=>Number.isSafeInteger(v)&&v>=0?v.toLocaleString('pt-BR'):'—';$('markets').textContent=count(x.freshMarkets);for(const [id,key] of [['coverageTotal','totalMarkets'],['coverageDelayed','delayedMarkets'],['coverageStale','staleMarkets'],['coverageEmpty','emptyMarkets'],['coverageTicks','recordedTicks'],['coverageGaps','discontinuities']])$(id).textContent=count(x.coverage?.[key]);$('accountAvailability').textContent='INDISPONÍVEL';$('accountReason').textContent='Acesso exclusivamente consultivo ainda não homologado.';$('stamp').textContent='Última observação: '+(x.checkedAt?new Date(x.checkedAt).toLocaleString('pt-BR'):'não confirmada');renderQueries(true);renderHistory(h);renderNotices(x);renderAlerts(x);renderControl(x.control);renderRecovery(x.recovery);const observationAge=Date.now()-x.checkedAt;if(!Number.isSafeInteger(x.checkedAt)||x.checkedAt<=0||observationAge<0||observationAge>15000)expireObservation(g);else observationTimer=setTimeout(()=>expireObservation(g),Math.max(0,15001-observationAge));$('dashboard').hidden=false;msg('Sessão confirmada.');clearTimeout(expiryTimer);expiryTimer=setTimeout(()=>{clear();msg('Sessão expirada. Entre novamente.')},Math.max(0,a.expires-Date.now()))}
 catch{if(g===generation){clear();msg('Sessão ou serviço não confirmado. Entre novamente ou tente mais tarde.')}}
 finally{if(g===generation){busy=false;$('refresh').disabled=false}}
}
$('login').addEventListener('submit',async e=>{e.preventDefault();if(busy||logoutPending)return;busy=true;const g=++generation;let password=$('password').value;const email=$('email').value.trim();$('password').value='';$('enter').disabled=true;msg('Autenticando…');try{const r=await request('/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});if(g!==generation)return;if(!r.ok)throw Error(r.status===429?'limit':'login');explicitLogout=false;busy=false;await refresh()}catch(e){if(g===generation){clear();msg(e.message==='limit'?'Muitas tentativas. Aguarde antes de tentar novamente.':'Acesso não confirmado.')}}finally{password='';if(g===generation){busy=false;$('enter').disabled=false}}});
$('refresh').onclick=refresh;
$('pauseCollector').onclick=()=>stopCollector('pause');
$('emergencyCollector').onclick=()=>stopCollector('emergency');
$('logout').onclick=async()=>{explicitLogout=true;logoutPending=true;clear();const g=generation;$('enter').disabled=true;try{const r=await request('/auth/logout',{method:'POST'});if(g===generation)msg(r.ok?'Sessão encerrada.':'Bloqueado localmente; revogação não confirmada.')}catch{if(g===generation)msg('Bloqueado localmente; revogação não confirmada.')}finally{logoutPending=false;if(explicitLogout)$('enter').disabled=false}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();msg('Sessão oculta; aguarde nova verificação.')}else void refresh()});
window.addEventListener('pagehide',clear);
window.addEventListener('pageshow',e=>{if(e.persisted)void refresh()});
if('serviceWorker' in navigator&&window.isSecureContext)navigator.serviceWorker.register('/mobile/sw.js',{scope:'/mobile/'}).catch(()=>{});
void refresh();
