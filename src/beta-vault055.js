'use strict';
(function(root){
const KEY='atlas.deriv.vault.v1',AAD=new TextEncoder().encode('ATLAS-DERIV-VAULT-V1'),GH_AAD=new TextEncoder().encode('ATLAS-GITHUB-VAULT-V1'),ITER=600000,enc=new TextEncoder(),dec=new TextDecoder();
const random=n=>crypto.getRandomValues(new Uint8Array(n));
const b64=x=>btoa(String.fromCharCode(...new Uint8Array(x))),un64=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0));
const validPAT=x=>typeof x==='string'&&/^pat_[A-Za-z0-9_-]{10,512}$/.test(x);
async function passwordKey(p,s){if(typeof p!=='string'||p.length<12||p.length>256)throw Error('Use uma senha de 12 a 256 caracteres.');const base=await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:s,iterations:ITER,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function prfKey(bytes){if(!bytes||bytes.byteLength!==32)throw Error('Passkey sem suporte à criptografia PRF. Use senha de proteção.');return crypto.subtle.importKey('raw',bytes,{name:'AES-GCM'},false,['encrypt','decrypt'])}
async function seal(pat,key){if(!validPAT(pat))throw Error('PAT inválido.');const iv=random(12),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:AAD},key,enc.encode(pat));return{iv:b64(iv),cipher:b64(cipher)}}
async function open(v,key){const iv=un64(v.iv),cipher=un64(v.cipher);if(iv.length!==12||cipher.length<16||cipher.length>2048)throw Error('Cofre inválido.');const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:AAD},key,cipher);const pat=dec.decode(plain);if(!validPAT(pat))throw Error('Cofre inválido.');return pat}
function read(){try{const x=JSON.parse(localStorage.getItem(KEY));if(x?.v!==1||!['passkey','password'].includes(x.method)||typeof x.salt!=='string'||typeof x.iv!=='string'||typeof x.cipher!=='string')return null;return x}catch{return null}}
async function assertion(id,salt){const result=await navigator.credentials.get({publicKey:{challenge:random(32),allowCredentials:[{type:'public-key',id:un64(id)}],userVerification:'required',timeout:60000,extensions:{prf:{eval:{first:salt}}}}});if(!result||b64(result.rawId)!==id)throw Error('Credencial não confirmada.');return prfKey(result.getClientExtensionResults()?.prf?.results?.first)}
const validGit=x=>typeof x==='string'&&/^github_pat_[A-Za-z0-9_]{10,512}$/.test(x);
async function sealGit(value,key){if(!validGit(value))throw Error('Token GitHub inválido.');const iv=random(12),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:GH_AAD},key,enc.encode(value));return{iv:b64(iv),cipher:b64(cipher)}}
async function openGit(v,key){const iv=un64(v.iv),cipher=un64(v.cipher);if(iv.length!==12||cipher.length<16||cipher.length>2048)throw Error('Cofre GitHub inválido.');const value=dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:GH_AAD},key,cipher));if(!validGit(value))throw Error('Cofre GitHub inválido.');return value}
root.AtlasVaultRules=Object.freeze({passwordKey,prfKey,seal,open,validPAT,sealGit,openGit,validGit});
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id),dialog=$('demoDialog');let busy=false,generation=0,sessionKey=null,sessionSalt=null,gitEpoch=0,activated=false;

function status(msg){$('vaultStatus').textContent=msg}
function paint(){const saved=read();$('vaultUnlock').hidden=!saved;$('vaultForget').hidden=!saved;$('vaultUnlock').disabled=busy;$('vaultForget').disabled=busy;$('vaultSavePasskey').disabled=busy||!navigator.credentials?.create||!window.PublicKeyCredential;$('vaultSavePassword').disabled=busy;$('vaultPasswordLabel').hidden=false;$('vaultSetup').open=!saved||$('vaultSetup').open;if(saved){$('vaultUnlock').textContent=saved.method==='passkey'?'Desbloquear com Windows Hello / passkey':'Desbloquear com senha';if(saved.method==='password')$('vaultPasswordLabel').hidden=false}if(!saved&&!busy)status('Nenhuma chave salva neste navegador.')}
function available(){const c=root.AtlasDemoContext?.();return !c?.locked&&!c?.paper&&!root.AtlasDemoRun?.busy()&&!$('demoCheck').disabled}
function alive(g){return g===generation&&dialog.open&&available()}
function finish(){busy=false; $('vaultPassword').value='';paint()}
async function save(method){if(busy||!available())return;const pat=$('demoPat').value.trim(),pw=$('vaultPassword').value,git=$('loginGithubPat').value.trim();if(git&&(!validGit(git)||!$('loginGithubConsent').checked)){status('Confirme o token GitHub e a autorização de envio.');return}if(!validPAT(pat)){status('Insira um PAT válido no campo acima, uma única vez.');return}if(read()&&!confirm('Substituir as credenciais salvas? Inclua novamente o GitHub para manter seu envio.'))return;busy=true;const g=++generation;paint();status('Protegendo chave…');
try{const salt=random(32);let key,id;
if(method==='passkey'){const c=await navigator.credentials.create({publicKey:{challenge:random(32),rp:{name:'ATLAS local'},user:{id:random(32),name:'atlas-local',displayName:'ATLAS — cofre Deriv'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{residentKey:'preferred',userVerification:'required'},attestation:'none',timeout:60000,extensions:{prf:{eval:{first:salt}}}}});if(!c)throw Error('Criação cancelada.');if(!alive(g))return;id=b64(c.rawId);const p=c.getClientExtensionResults()?.prf;if(p?.results?.first)key=await prfKey(p.results.first);else if(p?.enabled)key=await assertion(id,salt);else throw Error('Passkey sem suporte PRF. Use senha de proteção.');}
else key=await passwordKey(pw,salt);
const encrypted=await seal(pat,key),github=git?await sealGit(git,key):null;if(!alive(g))return;const record={v:1,method,salt:b64(salt),...encrypted,...(id?{id}:{}),...(github?{github}:{})};localStorage.setItem(KEY,JSON.stringify(record));sessionKey=key;sessionSalt=record.salt;gitEpoch++;activated=false;root.AtlasValidatorAuth?.pause();$('loginGithubPat').value='';$('loginGithubConsent').checked=false;$('demoPat').value='';$('vaultSetup').open=false;status('Chave cifrada e salva. Conectando DEMO…');await root.AtlasDemoAuth.connect(pat);
}catch(e){if(g===generation)status(e.name==='NotAllowedError'?'Confirmação cancelada ou passkey indisponível.':e.message==='Passkey sem suporte PRF. Use senha de proteção.'||e.message==='Use uma senha de 12 a 256 caracteres.'?e.message:'Não foi possível salvar. Verifique a compatibilidade e o armazenamento.')}finally{finish()}}
async function unlock(){if(busy||!available())return;const v=read();if(!v){status('Nenhuma chave salva.');return}busy=true;const g=++generation,pw=$('vaultPassword').value;paint();status('Desbloqueando…');
try{const salt=un64(v.salt);if(salt.length!==32)throw Error('Cofre inválido');const key=v.method==='passkey'?await assertion(v.id,salt):await passwordKey(pw,salt);const pat=await open(v,key);if(!alive(g))return;sessionKey=key;sessionSalt=v.salt;gitEpoch++;activated=false;status('Chave desbloqueada. Conectando DEMO…');await root.AtlasDemoAuth.connect(pat)}catch{if(g===generation)status('Não foi possível desbloquear. Confira a senha ou confirme a passkey.')}finally{finish()}}
$('vaultSavePasskey').onclick=()=>save('passkey');$('vaultSavePassword').onclick=()=>save('password');$('vaultUnlock').onclick=unlock;
$('vaultForget').onclick=()=>{if(!confirm('Remover a credencial salva deste navegador?'))return;generation++;lockGit();try{localStorage.removeItem(KEY)}catch{status('Falha ao remover a chave.');return}$('demoClear').click();$('vaultPassword').value='';paint()};
dialog.addEventListener('close',()=>{generation++;$('vaultPassword').value='';$('demoPat').value='';$('loginGithubPat').value='';$('loginGithubConsent').checked=false});
$('demoClear').addEventListener('click',()=>{generation++;lockGit();$('vaultPassword').value=''});
$('emergency').addEventListener('click',()=>{generation++;lockGit();$('vaultPassword').value=''});
window.addEventListener('pagehide',()=>{generation++;lockGit();$('vaultPassword').value=''});
window.addEventListener('storage',e=>{if(e.key===KEY){generation++;lockGit();paint()}});
function unlocked(){const saved=read();return !!sessionKey&&!!saved&&saved.salt===sessionSalt}
function gitState(){const el=$('validatorVaultState');if(el)el.textContent=unlocked()?(read()?.github?'GitHub salvo no cofre.':'Cofre desbloqueado. Configure GitHub uma vez.'):'Desbloqueie primeiro o cofre Deriv.'}
function lockGit(){gitEpoch++;sessionKey=null;sessionSalt=null;activated=false;root.AtlasValidatorAuth?.pause();gitState()}
async function activateGit(){gitState();if((activated&&root.AtlasValidatorAuth?.isEnabled())||!unlocked()||!root.AtlasDemoAuth?.isAuthenticated()||!root.AtlasValidatorAuth)return;const record=read(),key=sessionKey,e=gitEpoch;if(!record.github)return;try{const secret=await openGit(record.github,key);if(e!==gitEpoch||key!==sessionKey||!root.AtlasDemoAuth.isAuthenticated()||!unlocked()||root.AtlasValidatorAuth?.isEnabled())return;activated=root.AtlasValidatorAuth.enable(secret)===true}catch{root.AtlasValidatorAuth.notice('Não foi possível desbloquear GitHub. Configure novamente.')}}
async function saveGit(value){if(!unlocked()||!root.AtlasDemoAuth?.isAuthenticated())throw Error('Desbloqueie e conecte DEMO antes de salvar GitHub.');const record=read(),key=sessionKey,e=gitEpoch;const encrypted=await sealGit(value,key);if(e!==gitEpoch||key!==sessionKey||!unlocked()||!root.AtlasDemoAuth.isAuthenticated())throw Error('Sessão encerrada.');const current=read();localStorage.setItem(KEY,JSON.stringify({...current,github:encrypted}));gitEpoch++;activated=false;await activateGit();gitState()}
function forgetGit(){gitEpoch++;activated=false;const record=read();if(record?.github){const {github,...rest}=record;localStorage.setItem(KEY,JSON.stringify(rest))}root.AtlasValidatorAuth?.pause();gitState()}
root.AtlasVaultGithub=Object.freeze({save:saveGit,forget:forgetGit,unlocked,status:gitState,activate:activateGit});
window.addEventListener('atlas:deriv-authenticated',activateGit);
window.addEventListener('atlas:validator-ready',activateGit);
const initial=read();paint();if(initial){status('Chave salva. Desbloqueie para conectar.');$('demoOpen').textContent='Desbloquear DEMO';}
$('demoOpen').addEventListener('click',()=>{const v=read();if(v){status('Chave salva. Desbloqueie para conectar.');if(v.method==='password'){$('vaultPassword').focus()}else $('vaultUnlock').focus()}});
$('atlasLogin').onclick=()=>$('demoOpen').click();
$('validatorGoLogin').onclick=()=>{$('validatorDialog').close();$('demoOpen').click()};
function indicators(){const deriv=!!root.AtlasDemoAuth?.isAuthenticated(),git=root.AtlasValidatorAuth?.connectionState()??'off';$('atlasDerivState').textContent=deriv?'DERIV ON':'DERIV OFF';$('atlasDerivState').dataset.state=deriv?'on':'off';$('atlasGitState').textContent=git==='on'?'GITHUB ON':git==='pending'?'GITHUB …':'GITHUB OFF';$('atlasGitState').dataset.state=git;gitState()}
setInterval(indicators,1000);indicators();
})(globalThis);
