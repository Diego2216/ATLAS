'use strict';
// Presentation only. Never initiates orders, changes risk rules, or reads credentials.
(()=>{
const $=id=>document.getElementById(id), body=document.body, root=document.documentElement;
const views=[['command','Command Center','M3 3h18v18H3z M12 3v18 M3 12h18'],['markets','Market Intelligence','M3 17l5-6 4 3 8-9 M16 5h4v4'],['lab','Strategy Lab','M9 3h6 M10 3v7l-6 10h16l-6-10V3 M7 15h10'],['demo','Demo Control','M5 4l15 8-15 8z'],['performance','Performance','M3 20h18 M5 16v-5 M12 16V5 M19 16V9'],['risk','Risk Center','M12 3l8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6z M8 12l3 3 5-6'],['health','System Health','M2 12h5l3-7 4 14 3-7h5'],['settings','Settings','M4 7h16 M4 17h16 M9 4v6 M15 14v6']];
const themes=[['aurora','Aurora'],['emerald','Obsidian Emerald'],['quantum','Quantum Blue'],['titanium','Titanium'],['nebula','Nebula']];
const main=document.querySelector('main.main'), aside=document.querySelector('.shell aside'), header=document.querySelector('body > header');
if(!main||!aside||!header||!$('betaWorkspace')||!$('demoRunStart'))return;
const E=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const svgNS='http://www.w3.org/2000/svg', S=(tag,attrs)=>{const e=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e};
const button=(label,fn)=>{const b=E('button','',label);b.type='button';b.addEventListener('click',fn);return b};
const put=(e,v)=>{if(e&&e.textContent!==String(v))e.textContent=String(v)};
const val=id=>$(id)?.textContent?.trim()||'—';
const card=(title,cls='')=>{const c=E('section','nx-card '+cls);c.append(E('h2','',title));return c};
const line=(label)=>{const row=E('div','nx-status-row'),value=E('b','','—');row.append(E('span','',label),value);return [row,value]};
const prefKey='atlas.interface.next.v1';let pref={theme:'aurora',collapsed:false,legacy:false};
try{const p=JSON.parse(localStorage.getItem(prefKey)||'{}');if(themes.some(t=>t[0]===p.theme))pref.theme=p.theme;pref.collapsed=p.collapsed===true;pref.legacy=p.legacy===true}catch{}
function save(){try{localStorage.setItem(prefKey,JSON.stringify(pref))}catch{}}
let current='command',latest=null,queued=false;
const nav=E('nav','nx-nav');nav.setAttribute('aria-label','Módulos ATLAS NEXT');
const navButtons=new Map();
for(const [id,name,path] of views){const b=button('',()=>select(id));b.dataset.page='next-'+id;b.title=name;b.setAttribute('aria-label',name);const svg=S('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});svg.append(S('path',{d:path}));b.append(svg,E('span','',name));nav.append(b);navButtons.set(id,b)}
const collapse=button('Recolher menu',()=>{pref.collapsed=!pref.collapsed;applyPrefs()});collapse.title='Alternar menu lateral';collapse.setAttribute('aria-label','Alternar menu lateral');nav.append(collapse);aside.append(nav);
const toggle=button('Interface clássica',()=>setLegacy(!pref.legacy));toggle.className='nx-legacy';header.insertBefore(toggle,$('emergency'));
const dashboard=E('section','nx-dashboard');dashboard.setAttribute('aria-label','Central de comando');
const readiness=card('Prontidão das conexões','nx-readiness'),ring=E('div','nx-ring'),inner=E('div','nx-ring-inner'),readyTitle=E('strong','','Verificando'),readyCount=E('small','','—');inner.append(E('small','','Conexões verificadas'),readyTitle,readyCount);ring.append(inner);readiness.append(ring);
const connections=['Identidade autenticada','Cofre local','Deriv DEMO','GitHub privado','Core recente'].map(label=>{const [row,v]=line(label);readiness.append(row);return v});
const state=card('Estado agora'),age=E('div','nx-stat','—');state.append(age,E('p','','Idade do tick do mercado em foco'));
const fields=['Ambiente','Mercado em foco','Pesquisa Paper','Teste DEMO','Fonte'].map(label=>{const [row,v]=line(label);state.append(row);return v});
const marketCard=card('Sete mercados · últimos 60 dígitos','nx-market-overview'),marketRows=new Map();
const sourceCaption=E('p','','Aguardando dados · sequência de dígitos, não gráfico de preço.');marketCard.append(sourceCaption);
for(const [id,name] of [['R_100','Vol 100'],['R_75','Vol 75'],['R_50','Vol 50'],['R_25','Vol 25'],['R_10','Vol 10'],['RDBEAR','Bear'],['RDBULL','Bull']]){const row=E('div','nx-market-row'),digit=E('b','','—'),svg=S('svg',{viewBox:'0 0 120 30',preserveAspectRatio:'none',role:'img','aria-label':name+' sequência de dígitos'}),poly=S('polyline',{points:''}),info=E('small','','—');svg.append(poly);row.append(E('span','',name),digit,svg,info);marketCard.append(row);marketRows.set(id,{digit,poly,info})}
const riskCard=card('Proteções e limites'),riskText=E('p','','Aguardando conta DEMO.'),demoGate=E('p','','Aguardando avaliação.');riskCard.append(riskText,demoGate,button('Ver proteções',()=>select('risk')));
const action=card('Próxima ação'),nextText=E('p','','Verificando dados.'),actionRow=E('div','nx-action');actionRow.append(button('Pesquisa Paper',()=>select('lab')),button('Revisar teste DEMO',()=>select('demo')));action.append(nextText,actionRow);
dashboard.append(readiness,state,marketCard,riskCard,action);main.insertBefore(dashboard,$('notice').nextSibling);
const distribution=card('Dígitos finais · janela observada'),distSVG=S('svg',{viewBox:'0 0 220 220',role:'img','aria-label':'Distribuição dos dígitos 0 a 9',class:'nx-distribution'}),distBars=[];
const distN=S('text',{x:110,y:110,'text-anchor':'middle',fill:'currentColor','font-size':19});distN.textContent='n = —';distSVG.append(distN);
for(let d=0;d<10;d++){const angle=d*36-90,g=S('g',{transform:'translate(110 110) rotate('+angle+')'}),bar=S('line',{x1:48,y1:0,x2:48,y2:0,'stroke-width':12,stroke:'var(--nx-accent)'}),txt=S('text',{x:91,y:4,fill:'currentColor','font-size':12,'text-anchor':'middle',transform:'rotate('+(-angle)+' 91 0)'});txt.textContent=d;g.append(bar,txt);distSVG.append(g);distBars.push(bar)}
distribution.append(distSVG,E('p','','Frequências descritivas; não indicam previsibilidade.'));dashboard.append(distribution);
const themePanel=card('Identidade visual'),themeLabel=E('label','field','Tema ATLAS NEXT'),themeSelect=E('select');themeSelect.setAttribute('aria-label','Tema ATLAS NEXT');for(const [id,label] of themes){const opt=E('option','',label);opt.value=id;themeSelect.append(opt)}themeSelect.addEventListener('change',()=>{if(themes.some(t=>t[0]===themeSelect.value)){pref.theme=themeSelect.value;applyPrefs()}});themeLabel.append(themeSelect);themePanel.append(themeLabel,E('p','','Tema de apresentação. Estados de segurança preservam suas cores semânticas.'),button('Tela cheia',()=>$('uiFull').click()));main.insertBefore(themePanel,$('system'));
const riskSummary=card('Limites do motor DEMO'),riskLine=E('p','','—'),riskReason=E('p','','—');riskSummary.append(riskLine,riskReason,E('p','','Limites definidos pelo motor existente: stake de US$ 0,35 a US$ 1,00; 1–5 contratos por teste; até 20 por dia. A emergência permanece disponível no cabeçalho. Uma compra já confirmada pode liquidar normalmente.'),button('Revisar teste DEMO',()=>select('demo')));main.insertBefore(riskSummary,$('risk'));
const performance=card('Resultado acumulado · até 50 contratos exibidos'),perfText=E('p','','Aguardando histórico DEMO.'),perfSVG=S('svg',{viewBox:'0 0 600 160',role:'img','aria-label':'Resultado acumulado dos contratos DEMO exibidos',class:'nx-performance-chart'}),perfPath=S('polyline',{points:'',stroke:'var(--nx-accent)','stroke-width':2,fill:'none','vector-effect':'non-scaling-stroke'}),perfZero=S('line',{x1:0,x2:600,y1:80,y2:80,stroke:'var(--nx-edge)','stroke-dasharray':'5 5'});
perfSVG.append(perfZero,perfPath);performance.append(perfText,perfSVG,E('p','','Recorte dos contratos exibidos na consulta oficial, em ordem cronológica. Não é o saldo da conta, nem o histórico integral.'));main.insertBefore(performance,$('atlasLedgerPanel'));
const health=card('Telemetria do navegador'),healthAge=E('div','nx-stat','—'),healthNote=E('p','','—');health.append(healthAge,E('p','','RTT informado pelo feed público, quando disponível.'),healthNote);main.insertBefore(health,$('atlasCorePanel'));
const map=new Map();
function group(node,...ids){if(node)map.set(node,new Set(ids))}
const q=s=>document.querySelector(s);
group(dashboard,'command');group(themePanel,'settings');group(riskSummary,'risk');group(health,'health');group(performance,'performance');
group(q('.atlas-command'),'command','markets','health');group(q('.account-mode'),'command','demo','performance');group($('realWallet'),'command','demo','performance');group(q('.demo-wallet'),'command','performance');group(q('.demo-disclaimer'),'command','performance');group($('marketbar'),'markets','lab','demo');
group($('validatorPanel'),'health','settings');group($('atlasCorePanel'),'health');group($('atlasResearchPanel'),'lab');group($('atlasLedgerPanel'),'performance');group($('demoHistoryPanel'),'performance');
group($('betaWorkspace'),'lab','demo');group($('terminal'),'lab','demo');group($('operations'),'lab','demo');group(q('.beta-digit'),'lab');group(q('.beta-contract'),'lab','demo');group(q('.beta-manual-recent'),'lab');group(q('.beta-context'),'lab');group(q('.beta-auto'),'lab');group(q('.demo-run'),'demo');group($('betaSaved'),'lab');group(q('.beta-ops-history'),'lab');group($('betaHistory'),'lab');
group($('lab'),'lab');group($('differview'),'lab');group($('protocol'),'lab');group($('replay'),'lab');group($('review'),'lab');group($('multimarket'),'markets');group($('crossview'),'markets');group($('risk'),'risk');group($('audit'),'health');group($('quality'),'health');group($('system'),'settings');
const title=()=>views.find(v=>v[0]===current)?.[1]||'Command Center';
function applyPrefs(){body.classList.toggle('nx-collapsed',pref.collapsed);root.dataset.nextTheme=pref.theme;themeSelect.value=pref.theme;collapse.setAttribute('aria-expanded',String(!pref.collapsed));save()}
function paintView(){for(const [el,set] of map){const on=!pref.legacy&&set.has(current);el.classList.toggle('nx-panel-on',on);el.classList.toggle('nx-panel-off',!pref.legacy&&!on)}dashboard.hidden=pref.legacy;themePanel.hidden=pref.legacy;riskSummary.hidden=pref.legacy;health.hidden=pref.legacy;performance.hidden=pref.legacy;nav.hidden=pref.legacy;for(const [id,b] of navButtons){if(id===current)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}if(!pref.legacy){put($('heading'),title());$('multimarket').classList.toggle('active',current==='markets')}}
function setLegacy(v){pref.legacy=v;body.classList.toggle('nx-on',!v);toggle.textContent=v?'ATLAS NEXT':'Interface clássica';if(v){delete root.dataset.nextTheme;$('multimarket').classList.remove('active');put($('heading'),body.dataset.betaView==='analytics'?'Analítico':'Operação')}else applyPrefs();paintView();save()}
function select(id){if(!views.some(v=>v[0]===id))return;current=id;if(pref.legacy)setLegacy(false);paintView();update();window.scrollTo({top:0,behavior:'auto'})}
$('nav')?.addEventListener('click',()=>{if(!pref.legacy)setLegacy(true)},true);
$('guideOpen')?.addEventListener('click',()=>{if(!pref.legacy)setLegacy(true)},true);
document.addEventListener('keydown',e=>{if(pref.legacy||e.ctrlKey||e.metaKey||e.altKey||e.repeat||document.querySelector('dialog[open]')||e.target?.matches('input,textarea,select,[contenteditable],button'))return;const n=Number(e.key);if(Number.isInteger(n)&&n>=1&&n<=8){e.preventDefault();select(views[n-1][0])}});
function update(){
if(pref.legacy)return;
const core=$('coreTopState')?.dataset.state==='ok',deriv=$('atlasDerivState')?.dataset.state==='on',git=$('atlasGitState')?.dataset.state==='on',vault=globalThis.AtlasVaultGithub?.unlocked?.()===true;
const statuses=[[true,'Terminal autenticado'],[vault,vault?'Desbloqueado':'Bloqueado'],[deriv,val('atlasDerivState')],[git,val('atlasGitState')],[core,val('coreTopState')]];
statuses.forEach(([ok,label],i)=>{connections[i].dataset.ok=String(ok);put(connections[i],label)});
const count=statuses.filter(x=>x[0]).length;ring.style.setProperty('--nx-ready',count*20+'%');put(readyTitle,count===5?'Conectado':'Atenção');put(readyCount,count+' de 5 estados confirmados');
put(age,val('commandAge'));const isReal=body.dataset.accountMode==='real',r=globalThis.AtlasDemoRun?.diagnostic?.(),paper=$('opsStop')?.disabled===false;
[isReal?'REAL · consulta':'DEMO',val('commandMarket'),paper?'Coleta em andamento':'Sem coleta ativa',r&&r.phase!=='idle'?r.phase:'Sem teste ativo',latest?.source==='local'?'Simulação local':val('commandStatus')].forEach((v,i)=>put(fields[i],v));
const reason=$('demoRunGate')?.querySelector('span')?.textContent||'—';const risk=val('demoRiskStatus');put(riskText,risk);put(demoGate,reason);put(riskLine,risk);put(riskReason,reason);
put(nextText,isReal?'Conta REAL: somente consulta.':!vault?'Desbloqueie o cofre para conectar a conta DEMO.':$('demoRunStart')?.disabled?reason:'Revise os parâmetros e autorize o teste DEMO antes de iniciar.');
put(healthAge,val('opsPing'));put(healthNote,'Última interrupção: '+val('opsDisconnect')+' · '+val('corePanelState'));
if(latest?.multi?.series){put(sourceCaption,(latest.source==='local'?'Simulação local':'Feed público Deriv')+' · sequência de dígitos, não gráfico de preço nem sinal.');for(const [id,row] of marketRows){const a=(latest.multi.series[id]||[]).slice(-60);put(row.digit,a.at(-1)??'—');row.poly.setAttribute('points',a.map((d,i)=>(i*120/Math.max(1,a.length-1)).toFixed(1)+','+(29-3*d)).join(' '));const q=latest.multi.quality?.find(q=>q.symbol===id);put(row.info,q?.age!=null?(q.age/1000).toFixed(1)+' s':a.length?'n='+a.length:'Sem dados')}}
if(latest?.counts&&current==='command'){const n=latest.counts.reduce((a,b)=>a+b,0),max=Math.max(1,...latest.counts);distN.textContent='n = '+n;distBars.forEach((b,d)=>b.setAttribute('x2',48+35*(latest.counts[d]||0)/max));}
if(current==='performance'){
const rows=[...$('demoHistoryRows').querySelectorAll('.listrow b')],usd=rows.map(el=>{const t=el.textContent.replace(/\s/g,'');if(!/^-?US\$[0-9.]+,[0-9]{2}$/.test(t))return null;return Math.round(Number(t.replace('US$','').replace(/\./g,'').replace(',','.'))*100)}).reverse();
if(isReal||!deriv||!usd.length||usd.some(v=>v===null)){perfPath.setAttribute('points','');put(perfText,isReal?'Conta REAL somente consulta.':'Histórico DEMO USD ainda não confirmado.')}else{let sum=0;const a=[0,...usd.map(v=>sum+=v)],lo=Math.min(0,...a),hi=Math.max(0,...a),span=Math.max(1,hi-lo),y=v=>145-(v-lo)*130/span;perfZero.setAttribute('y1',y(0));perfZero.setAttribute('y2',y(0));perfPath.setAttribute('points',a.map((v,i)=>(i*600/(a.length-1)).toFixed(1)+','+y(v).toFixed(1)).join(' '));put(perfText,usd.length+' contratos exibidos · '+new Intl.NumberFormat('pt-BR',{style:'currency',currency:'USD'}).format(sum/100));}}
if(current==='health'&&Array.isArray(latest?.multi?.quality)){
const table=E('table'),head=E('thead'),tr=E('tr');for(const t of ['Mercado','Ticks aceitos','Idade (s)','Lacunas >15s','Maior intervalo (s)','Última cotação','Estado'])tr.append(E('th','',t));head.append(tr);table.append(head);const tb=E('tbody');for(const row of latest.multi.quality){const tr=E('tr');for(const x of [row.symbol,row.count,row.age===null?'—':(row.age/1000).toFixed(1),row.gaps,(row.maxGap/1000).toFixed(1),row.quote??'—',row.status])tr.append(E('td','',x));tb.append(tr)}table.append(tb);$('qualityRows').replaceChildren(table);put($('qualitySummary'),'Fonte: '+latest.source+' · medições do navegador');
}
if(current==='lab'){const cells=[...document.querySelectorAll('#matrix td')],max=Math.max(1,...cells.map(c=>Number(c.textContent)||0));for(const c of cells)c.style.setProperty('--nx-heat',String(.04+.55*(Number(c.textContent)||0)/max))}
}
function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;update()})}
window.addEventListener('atlas:visual',e=>{latest=e.detail;schedule()});
const watch=new MutationObserver(schedule);for(const id of ['atlasDerivState','atlasGitState','coreTopState','demoRiskStatus','demoRunGate','opsPing','accountModeStatus','demoHistoryRows'])if($(id))watch.observe($(id),{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['data-state']});
window.addEventListener('pagehide',()=>watch.disconnect(),{once:true});
setLegacy(pref.legacy);update();
})();
