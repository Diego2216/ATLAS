'use strict';
(function(root){
const APP_ID='35aRJAryVAXqX2nZbIJ1J',ENDPOINT='https://api.derivws.com/trading/v1/options/accounts';
function demoAccounts(payload){
 if(!payload||!Array.isArray(payload.data))throw Error('Formato de resposta não reconhecido.');
 const out=[],seen=new Set();
 for(const a of payload.data){if(!a||a.account_type!=='demo'||a.status!=='active'||typeof a.account_id!=='string'||!a.account_id||seen.has(a.account_id))continue;
 seen.add(a.account_id);const b=a.balance,number=(typeof b==='number'||typeof b==='string'&&b.trim()!=='')?Number(b):NaN;
 out.push({maskedId:'••••'+a.account_id.slice(-4),balance:Number.isFinite(number)&&number>=0?number:null,currency:typeof a.currency==='string'&&/^[A-Z]{3}$/.test(a.currency)?a.currency:null});}
 return out;
}
async function lookup(token,fetcher=fetch,signal){
 if(typeof token!=='string'||!/^pat_[A-Za-z0-9_-]+$/.test(token))throw Error('Informe um PAT válido da Deriv.');
 const response=await fetcher(ENDPOINT,{method:'GET',headers:{Authorization:'Bearer '+token,'Deriv-App-ID':APP_ID,Accept:'application/json'},credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal});
 if(!response.ok)throw Error(response.status===401?'Autenticação recusada (401). Confira o PAT e o App ID.':response.status===403?'Acesso negado (403). Confira o escopo exigido pela Deriv.':'API indisponível (HTTP '+response.status+').');
 return demoAccounts(await response.json());
}
root.AtlasBetaDemo=Object.freeze({demoAccounts,lookup});
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id),dialog=$('demoDialog');let controller=null;
function fmt(a){return a.balance===null||a.currency===null?'Saldo indisponível':new Intl.NumberFormat('pt-BR',{style:'currency',currency:a.currency}).format(a.balance)}
function wallet(a){$('demoBalance').textContent=a?fmt(a):'—';$('demoAccountLabel').textContent=a?'DEMO '+a.maskedId:'Conta não consultada';$('demoWalletStatus').textContent=a?'Consultado às '+new Date().toLocaleTimeString('pt-BR')+' · não é saldo ao vivo':'Somente consulta de saldo'}
function clear(){controller?.abort();controller=null;$('demoPat').value='';$('demoCheck').disabled=false;$('demoAccounts').replaceChildren();$('demoStatus').textContent='Não consultada.';wallet(null)}
$('demoOpen').onclick=()=>{if(!dialog.open){dialog.showModal();$('demoPat').focus()}};
$('demoClose').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{$('demoPat').value='';if(controller){controller.abort();controller=null;$('demoCheck').disabled=false;$('demoStatus').textContent='Consulta cancelada.'}});
$('demoClear').onclick=clear;
$('demoCheck').onclick=async()=>{
 if(controller)return;let token=$('demoPat').value.trim();$('demoPat').value='';wallet(null);$('demoAccounts').replaceChildren();
 const active=new AbortController();controller=active;$('demoCheck').disabled=true;$('demoStatus').textContent='Consultando Deriv…';const timeout=setTimeout(()=>active.abort(),15000);
 try{const accounts=await lookup(token,fetch,active.signal);if(controller!==active)return;
 $('demoStatus').textContent=accounts.length?'Conta(s) DEMO ativa(s): '+accounts.length+' · selecione para exibir.':'Nenhuma conta DEMO ativa encontrada. Acesso bloqueado.';
 for(const a of accounts){const btn=document.createElement('button');btn.type='button';btn.textContent='DEMO '+a.maskedId+' · '+fmt(a);btn.onclick=()=>{wallet(a);dialog.close()};$('demoAccounts').append(btn)}
 if(accounts.length===1)wallet(accounts[0]);
 }catch(e){if(controller===active)$('demoStatus').textContent=e.name==='AbortError'?'Consulta interrompida ou expirou.':e instanceof TypeError?'Falha de rede ou acesso do navegador. Nenhum proxy utilizado.':String(e.message).slice(0,160)}
 finally{token='';clearTimeout(timeout);if(controller===active){controller=null;$('demoCheck').disabled=false}}
};
window.addEventListener('pagehide',clear,{once:true});
})(globalThis);
