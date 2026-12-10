'use strict';
const $=id=>document.getElementById(id);
let frame=null,expires=0,expiryTimer=null,loadTimer=null,handshakePassword='',generation=0,checking=false,submitting=false;
function message(x){$('message').textContent=x}
function clear(){generation++;checking=false;submitting=false;handshakePassword='';$('password').value='';clearTimeout(loadTimer);clearTimeout(expiryTimer);try{frame?.contentWindow.document.getElementById('emergency')?.click()}catch{}if(frame)frame.onload=null;frame?.remove();frame=null;expires=0;document.body.classList.remove('active');$('submit').disabled=false}
async function logout(){clear();const g=generation;$('submit').disabled=true;try{const response=await fetch('/auth/logout',{method:'POST',credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000)});if(g===generation)message(response.ok?'Sessão encerrada. Entre novamente.':'Terminal bloqueado localmente. A revogação no servidor não foi confirmada.')}catch{if(g===generation)message('Terminal bloqueado localmente. A revogação no servidor não foi confirmada.')}finally{if(g===generation)$('submit').disabled=false}}
window.AtlasShellLogout=logout;
function expire(){if(expires&&Date.now()>=expires){void logout();return true}return false}
async function revalidate(){if(!frame||checking||document.hidden||expire())return;const g=generation;checking=true;try{const r=await fetch('/auth/status',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000)});if(g!==generation)return;if(!r.ok)throw Error('invalid_session');const x=await r.json();if(g!==generation)return;if(x.ok!==true||x.expires!==expires||x.expires<=Date.now())throw Error('invalid_session')}catch{if(g===generation){clear();message('Não foi possível confirmar a sessão. Terminal bloqueado. Entre novamente.')}}finally{if(g===generation)checking=false}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)void revalidate()});
window.addEventListener('pageshow',e=>{if(e.persisted)void revalidate()});
$('login').onsubmit=async e=>{e.preventDefault();if(frame||submitting||$('submit').disabled)return;submitting=true;const g=++generation;let password=$('password').value;const email=$('email').value.trim();$('password').value='';$('submit').disabled=true;message('Autenticando…');try{const r=await fetch('/auth/login',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password}),signal:AbortSignal.timeout(90000)});if(g!==generation)return;if(!r.ok)throw Error(r.status===429?'Muitas tentativas. Tente novamente mais tarde.':'E-mail ou senha não confirmados.');const x=await r.json();if(g!==generation)return;if(x.ok!==true||!Number.isSafeInteger(x.expires)||x.expires<=Date.now())throw Error('Sessão inválida.');expires=x.expires;handshakePassword=password;password='';const f=document.createElement('iframe');f.title='Terminal ATLAS autenticado';frame=f;f.onload=()=>{if(frame!==f||g!==generation||expire())return;f.onload=null;clearTimeout(loadTimer);const pw=handshakePassword;handshakePassword='';try{if(typeof f.contentWindow.AtlasLoginVault?.accept!=='function')throw Error('Terminal não inicializou. Atualize a página e entre novamente.');f.contentWindow.AtlasLoginVault.accept(pw);document.body.classList.add('active')}catch(e){clear();message(e.message==='Terminal não inicializou. Atualize a página e entre novamente.'?e.message:'Falha na abertura do cofre. Entre novamente.')}};f.src='/terminal?v=063';document.body.append(f);loadTimer=setTimeout(()=>{if(g===generation){clear();message('Terminal não respondeu. Entre novamente.')}},90000);expiryTimer=setTimeout(expire,Math.max(0,expires-Date.now()));}catch(e){if(g===generation){clear();message(e.name==='TimeoutError'?'Tempo de resposta excedido. Tente novamente.':e.message||'Não foi possível entrar.')}}finally{password='';if(g===generation)submitting=false}};
window.addEventListener('pagehide',()=>{clear()});

// RC08: decorative login network only. Never reads credentials, sends events or accesses the terminal.
(()=>{
 const canvas=document.getElementById('nxLoginCanvas');if(!canvas)return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 let w=0,h=0,points=[],raf=0,last=0,alive=true;
 const mouse={x:0,y:0,tx:0,ty:0,active:false};
 const visible=()=>alive&&!document.hidden&&!document.body.classList.contains('active');
 const motion=()=>visible()&&!media.matches;
 function resize(){
  w=Math.max(1,window.innerWidth);h=Math.max(1,window.innerHeight);
  const dpr=Math.min(window.devicePixelRatio||1,1.5);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  const count=Math.min(76,Math.max(18,Math.round(w*h/24000)));
  points=Array.from({length:count},(_,i)=>({x:((i*.61803398875+.13)%1)*w,y:((i*.754877666+.27)%1)*h,phase:i*2.39996,speed:.7+(i%5)*.12,dx:0,dy:0}));
  mouse.active=false;draw(0,false);
 }
 function draw(t,animate){
  ctx.clearRect(0,0,w,h);
  const follow=animate&&mouse.active,rad=Math.min(260,Math.max(150,w*.16)),link=Math.min(190,Math.max(100,w*.10));
  if(follow){mouse.x+=(mouse.tx-mouse.x)*.16;mouse.y+=(mouse.ty-mouse.y)*.16}
  for(const p of points){
   const x=p.x+(animate?Math.sin(t*.00022*p.speed+p.phase)*29:0),y=p.y+(animate?Math.cos(t*.00019*p.speed+p.phase)*24:0);
   const dx=mouse.x-x,dy=mouse.y-y,d=Math.hypot(dx,dy),f=follow&&d<rad?.34*(1-d/rad):0;
   const ax=dx*f,ay=dy*f;p.dx+=(ax-p.dx)*.12;p.dy+=(ay-p.dy)*.12;
   p.cx=x+(animate?p.dx:0);p.cy=y+(animate?p.dy:0);
  }
  for(let i=0;i<points.length;i++)for(let k=i+1;k<points.length;k++){
   const a=points[i],b=points[k],d=Math.hypot(a.cx-b.cx,a.cy-b.cy);if(d>=link)continue;
   ctx.strokeStyle='rgba(34,211,238,'+(.10+.35*(1-d/link))+')';ctx.lineWidth=.85;ctx.beginPath();ctx.moveTo(a.cx,a.cy);ctx.lineTo(b.cx,b.cy);ctx.stroke();
  }
  for(const p of points){
   const d=Math.hypot(mouse.x-p.cx,mouse.y-p.cy);
   if(follow&&d<rad){ctx.strokeStyle='rgba(34,211,238,'+(.68*(1-d/rad))+')';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(p.cx,p.cy);ctx.lineTo(mouse.x,mouse.y);ctx.stroke()}
   ctx.fillStyle='rgba(52,232,160,'+(follow&&d<rad?.92:.52)+')';ctx.beginPath();ctx.arc(p.cx,p.cy,follow&&d<rad?2.4:1.65,0,Math.PI*2);ctx.fill();
  }
  if(follow){const glow=ctx.createRadialGradient(mouse.x,mouse.y,0,mouse.x,mouse.y,rad);glow.addColorStop(0,'rgba(34,211,238,.075)');glow.addColorStop(1,'rgba(34,211,238,0)');ctx.fillStyle=glow;ctx.fillRect(mouse.x-rad,mouse.y-rad,2*rad,2*rad)}
 }
 function tick(t){raf=0;if(!motion())return;if(t-last>=16){last=t;draw(t,true)}raf=requestAnimationFrame(tick)}
 function sync(){if(motion()){if(!raf)raf=requestAnimationFrame(tick)}else{if(raf)cancelAnimationFrame(raf);raf=0;mouse.active=false;if(visible())draw(0,false);else ctx.clearRect(0,0,w,h)}}
 window.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||!motion())return;if(!mouse.active){mouse.x=e.clientX;mouse.y=e.clientY}mouse.tx=e.clientX;mouse.ty=e.clientY;mouse.active=true},{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>{mouse.active=false},{passive:true});
 window.addEventListener('blur',()=>{mouse.active=false});
 window.addEventListener('resize',()=>{resize();sync()},{passive:true});
 document.addEventListener('visibilitychange',sync);media.addEventListener('change',sync);
 const observer=new MutationObserver(sync);observer.observe(document.body,{attributes:true,attributeFilter:['class']});
 window.addEventListener('pagehide',()=>{alive=false;sync();observer.disconnect()});
 window.addEventListener('pageshow',()=>{if(!alive){alive=true;observer.observe(document.body,{attributes:true,attributeFilter:['class']});resize();sync()}});
 resize();sync();
})();
