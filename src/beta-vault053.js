'use strict';
(function(root){
const KEY='atlas.deriv.vault.v1',AAD=new TextEncoder().encode('ATLAS-DERIV-VAULT-V1'),ITER=600000,enc=new TextEncoder(),dec=new TextDecoder();
const random=n=>crypto.getRandomValues(new Uint8Array(n));
const b64=x=>btoa(String.fromCharCode(...new Uint8Array(x))),un64=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0));
const validPAT=x=>typeof x==='string'&&/^pat_[A-Za-z0-9_-]{10,512}$/.test(x);
async function passwordKey(p,s){if(typeof p!=='string'||p.length<12||p.length>256)throw Error('Use uma senha de 12 a 256 caracteres.');const base=await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:s,iterations:ITER,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function prfKey(bytes){if(!bytes||bytes.byteLength!==32)throw Error('Passkey sem suporte à criptografia PRF. Use senha de proteção.');return crypto.subtle.importKey('raw',bytes,{name:'AES-GCM'},false,['encrypt','decrypt'])}
async function seal(pat,key){if(!validPAT(pat))throw Error('PAT inválido.');const iv=random(12),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:AAD},key,enc.encode(pat));return{iv:b64(iv),cipher:b64(cipher)}}
async function open(v,key){const iv=un64(v.iv),cipher=un64(v.cipher);if(iv.length!==12||cipher.length<16||cipher.length>2048)throw Error('Cofre inválido.');const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:AAD},key,cipher);const pat=dec.decode(plain);if(!validPAT(pat))throw Error('Cofre inválido.');return pat}
function read(){try{const x=JSON.parse(localStorage.getItem(KEY));if(x?.v!==1||!['passkey','password'].includes(x.method)||typeof x.salt!=='string'||typeof x.iv!=='string'||typeof x.cipher!=='string')return null;return x}catch{return null}}
async function assertion(id,salt){const result=await navigator.credentials.get({publicKey:{challenge:random(32),allowCredentials:[{type:'public-key',id:un64(id)}],userVerification:'required',timeout:60000,extensions:{prf:{eval:{first:salt}}}}});if(!result||b64(result.rawId)!==id)throw Error('Credencial não confirmada.');return prfKey(result.getClientExtensionResults()?.prf?.results?.first)}
root.AtlasVaultRules=Object.freeze({passwordKey,prfKey,seal,open,validPAT});
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id),dialog=$('demoDialog');let busy=false,generation=0;
function status(msg){$('vaultStatus').textContent=msg}
function paint(){const saved=read();$('vaultUnlock').hidden=!saved;$('vaultForget').hidden=!saved;$('vaultUnlock').disabled=busy;$('vaultForget').disabled=busy;$('vaultSavePasskey').disabled=busy||!navigator.credentials?.create||!window.PublicKeyCredential;$('vaultSavePassword').disabled=busy;$('vaultPasswordLabel').hidden=false;$('vaultSetup').open=!saved||$('vaultSetup').open;if(saved){$('vaultUnlock').textContent=saved.method==='passkey'?'Desbloquear com Windows Hello / passkey':'Desbloquear com senha';if(saved.method==='password')$('vaultSetup').open=true}if(!saved&&!busy)status('Nenhuma chave salva neste navegador.')}
function available(){const c=root.AtlasDemoContext?.();return !c?.locked&&!c?.paper&&!root.AtlasDemoRun?.busy()&&!$('demoCheck').disabled}
function alive(g){return g===generation&&dialog.open&&available()}
function finish(){busy=false; $('vaultPassword').value='';paint()}
async function save(method){if(busy||!available())return;const pat=$('demoPat').value.trim(),pw=$('vaultPassword').value;if(!validPAT(pat)){status('Insira um PAT válido no campo acima, uma única vez.');return}if(read()&&!confirm('Substituir a chave salva neste navegador?'))return;busy=true;const g=++generation;paint();status('Protegendo chave…');
try{const salt=random(32);let key,id;
if(method==='passkey'){const c=await navigator.credentials.create({publicKey:{challenge:random(32),rp:{name:'ATLAS local'},user:{id:random(32),name:'atlas-local',displayName:'ATLAS — cofre Deriv'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{residentKey:'preferred',userVerification:'required'},attestation:'none',timeout:60000,extensions:{prf:{eval:{first:salt}}}}});if(!c)throw Error('Criação cancelada.');if(!alive(g))return;id=b64(c.rawId);const p=c.getClientExtensionResults()?.prf;if(p?.results?.first)key=await prfKey(p.results.first);else if(p?.enabled)key=await assertion(id,salt);else throw Error('Passkey sem suporte PRF. Use senha de proteção.');}
else key=await passwordKey(pw,salt);
const encrypted=await seal(pat,key);if(!alive(g))return;const record={v:1,method,salt:b64(salt),...encrypted,...(id?{id}:{})};localStorage.setItem(KEY,JSON.stringify(record));$('demoPat').value='';$('vaultSetup').open=false;status('Chave cifrada e salva. Conectando DEMO…');await root.AtlasDemoAuth.connect(pat);
}catch(e){if(g===generation)status(e.name==='NotAllowedError'?'Confirmação cancelada ou passkey indisponível.':e.message==='Passkey sem suporte PRF. Use senha de proteção.'||e.message==='Use uma senha de 12 a 256 caracteres.'?e.message:'Não foi possível salvar. Verifique a compatibilidade e o armazenamento.')}finally{finish()}}
async function unlock(){if(busy||!available())return;const v=read();if(!v){status('Nenhuma chave salva.');return}busy=true;const g=++generation,pw=$('vaultPassword').value;paint();status('Desbloqueando…');
try{const salt=un64(v.salt);if(salt.length!==32)throw Error('Cofre inválido');const key=v.method==='passkey'?await assertion(v.id,salt):await passwordKey(pw,salt);const pat=await open(v,key);if(!alive(g))return;status('Chave desbloqueada. Conectando DEMO…');await root.AtlasDemoAuth.connect(pat)}catch{if(g===generation)status('Não foi possível desbloquear. Confira a senha ou confirme a passkey.')}finally{finish()}}
$('vaultSavePasskey').onclick=()=>save('passkey');$('vaultSavePassword').onclick=()=>save('password');$('vaultUnlock').onclick=unlock;
$('vaultForget').onclick=()=>{if(!confirm('Remover a credencial salva deste navegador?'))return;generation++;try{localStorage.removeItem(KEY)}catch{status('Falha ao remover a chave.');return}$('demoClear').click();$('vaultPassword').value='';paint()};
dialog.addEventListener('close',()=>{generation++;$('vaultPassword').value='';$('demoPat').value=''});
$('demoClear').addEventListener('click',()=>{generation++;$('vaultPassword').value=''});
$('emergency').addEventListener('click',()=>{generation++;$('vaultPassword').value=''});
window.addEventListener('pagehide',()=>{generation++;$('vaultPassword').value=''});
window.addEventListener('storage',e=>{if(e.key===KEY){generation++;paint()}});
const initial=read();paint();if(initial){status('Chave salva. Desbloqueie para conectar.');$('demoOpen').textContent='Desbloquear DEMO';}
$('demoOpen').addEventListener('click',()=>{const v=read();if(v){status('Chave salva. Desbloqueie para conectar.');if(v.method==='password'){$('vaultSetup').open=true;$('vaultPassword').focus()}else $('vaultUnlock').focus()}});
})(globalThis);
