'use strict';
(function(root){
 const titles=Object.freeze(['Autenticação e segurança','Infraestrutura','Feed de mercados','ATLAS Intelligence','Pesquisa Paper','Motor operacional DEMO','Gerenciamento de risco','Financeiro e reconciliação','Auditoria automática','Interface definitiva','Testes automatizados','Entrega V1.0']);
 function parseBacklog(source){
  if(typeof source!=='string'||source.length>250000)throw Error('Backlog inválido');
  const sectors=titles.map((title,i)=>({id:i+1,title,V:0,P:0,A:0})),seen=new Set();let sector=0;
  for(const line of source.split(/\r?\n/)){
   const h=/^##\s+(\d+)\.\s+/.exec(line);if(h){sector=Number(h[1]);if(sector<1||sector>12)throw Error('Setor inválido');continue}
   if(!/^\|\s*\d{3}\s*\|/.test(line))continue;
   const m=/^\|\s*(\d{3})\s*\|[^|]*\|\s*([VPA])\s*\|/.exec(line);
   if(!m)throw Error('Estado de tarefa inválido');
   const id=Number(m[1]);if(id<1||id>120||seen.has(id)||sector!==Math.ceil(id/10))throw Error('Identidade de tarefa inválida');
   seen.add(id);sectors[sector-1][m[2]]++;
  }
  if(seen.size!==120||sectors.some(s=>s.V+s.P+s.A!==10))throw Error('Backlog incompleto');
  const summarize=s=>({...s,total:s.V+s.P+s.A,advance:Math.round(1000*(s.V+.5*s.P)/(s.V+s.P+s.A))/10,validated:Math.round(1000*s.V/(s.V+s.P+s.A))/10,started:Math.round(1000*(s.V+s.P)/(s.V+s.P+s.A))/10});
  const total=sectors.reduce((a,s)=>({V:a.V+s.V,P:a.P+s.P,A:a.A+s.A}),{V:0,P:0,A:0});
  return {sectors:sectors.map(summarize),total:summarize(total)};
 }
 function parseBeta(source){
  if(typeof source!=='string'||source.length>25000)throw Error('Fonte inválida');
  const x=JSON.parse(source),n=x?.rounds?.executed, addressed=x?.rounds?.addressed===undefined?n:x.rounds.addressed;
  if(x?.schema!=='atlas.beta.progress.v1'||x.scope!=='beta-functional'||x.rounds?.total!==30||!Number.isInteger(n)||n<0||n>30||!Number.isSafeInteger(addressed)||addressed<n||!['blocked','ready'].includes(x.release)||!Array.isArray(x.sectors)||x.sectors.length!==10)throw Error('Escopo inválido');
  const names=['Login','Deriv','GitHub','Feed','Indicadores','Pesquisa Paper','DEMO','Financeiro','Proteções','Estabilidade'];
  const sectors=x.sectors.map((s,i)=>{if(s?.id!==i+1||s.title!==names[i]||typeof s.initial!=='boolean'||typeof s.evidence!=='string'||!s.evidence.trim()||s.evidence.length>500||typeof s.pending!=='string'||!s.pending.trim()||s.pending.length>500)throw Error('Setor inválido');return{id:s.id,title:s.title,initial:s.initial,evidence:s.evidence,pending:s.pending,estimate:s.initial?100:50}});
  if(x.release==='ready')throw Error('Liberação exige revisão independente; este painel não homologa');
  const initial=sectors.filter(s=>s.initial).length;
  return{sectors,release:x.release,rounds:{executed:n,total:30,addressed,percent:Math.round(1000*n/30)/10},developmentEstimate:sectors.reduce((a,s)=>a+s.estimate,0)/10,initialEstimate:initial*10};
 }
 root.AtlasProgress=Object.freeze({parseBacklog,parseBeta});if(typeof document==='undefined')return;
 const $=id=>document.getElementById(id),fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:1})+'%';
 function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
 function meter(value,label,cls){const wrap=node('div','meter');wrap.setAttribute('role','progressbar');wrap.setAttribute('aria-label',label);wrap.setAttribute('aria-valuemin','0');wrap.setAttribute('aria-valuemax','100');wrap.setAttribute('aria-valuenow',String(value));const bar=node('div',cls);bar.style.width=value+'%';wrap.append(bar);return wrap}
 function metric(label,value){const e=node('div','metric');e.append(node('span','muted',label),node('strong','',fmt(value)));return e}
 function render(data){
  $('summary').replaceChildren(metric('Desenvolvimento estimado',data.developmentEstimate),metric('Validação inicial histórica',data.initialEstimate),metric('Roteiro inicial executado',data.rounds.percent));
  $('counts').textContent=data.rounds.executed+'/'+data.rounds.total+' rodadas do roteiro inicial · '+data.rounds.addressed+' rodadas abordadas no total · publicação bloqueada · homologação pendente';
  $('sectors').replaceChildren(...data.sectors.map(s=>{const card=node('article','sector'),head=node('div','sectorhead');head.append(node('h2','',String(s.id).padStart(2,'0')+' · '+s.title),node('strong','score',fmt(s.estimate)));card.append(head,meter(s.estimate,s.title+' — estimativa histórica','advance'),node('p','muted',s.initial?'Confirmação inicial anterior, não homologada na candidata.':'Setor parcialmente desenvolvido ou não homologado.'),node('p','',s.evidence),node('p','muted','Pendente: '+s.pending));return card}));
 }
 let loading=false;async function refresh(){
  if(loading)return;loading=true;$('refresh').disabled=true;$('status').textContent='Consultando o progresso da Beta no GitHub…';$('summary').replaceChildren();$('sectors').replaceChildren();$('counts').textContent='';$('revision').textContent='';
  try{const url='https://api.github.com/repos/Diego2216/ATLAS/contents/docs/BETA_FUNCTIONAL_STATUS.json?ref=atlas%2Fbeta-functional';const r=await fetch(url,{credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',headers:{Accept:'application/vnd.github+json'},signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('GitHub HTTP '+r.status);const x=await r.json();if(x.encoding!=='base64'||typeof x.content!=='string'||x.content.length>340000||!/^[a-f0-9]{40}$/.test(x.sha))throw Error('Resposta de origem inválida');const data=parseBeta(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(x.content.replace(/\s/g,'')),c=>c.charCodeAt(0))));render(data);$('status').textContent='Consulta confirmada em '+new Date().toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})+' (Brasília)';$('revision').textContent='Revisão do arquivo: '+x.sha.slice(0,12)}
  catch(e){$('status').textContent='Não foi possível confirmar o progresso atual. Atualize novamente. Nenhum percentual foi estimado.'}finally{loading=false;$('refresh').disabled=false}
 }
 $('refresh').addEventListener('click',refresh);refresh();
})(globalThis);
