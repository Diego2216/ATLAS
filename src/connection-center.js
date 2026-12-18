const fields = {manualStakeMinor:'Stake manual',capitalMinor:'Capital',sessionLossMinor:'Perda por sessão',
  dayLossMinor:'Perda diária',weekLossMinor:'Perda semanal',monthLossMinor:'Perda mensal',dailyOperations:'Operações por dia'};
const states = {STOPPED:'Parado',RUNNING:'Simulando',PAUSED:'Pausado',EMERGENCY_LOCK:'Bloqueado',DRAINING:'Finalizando'};
const labels = {buy:'Compra',sell:'Venda',deposit:'Depósito',withdrawal:'Saque',adjustment:'Ajuste'};
const messages = {STALE:'Estado alterado. Atualize a página para revisar o perfil.',BLOCKED:'Ação bloqueada. Confira o estado e os valores.',
  LIMITED:'Aguarde 15 segundos antes de consultar novamente.',UNVERIFIED:'Conta ou extrato sem validação.',INTERRUPTED:'Consulta interrompida.'};
const panels = new Map();
const feed = document.querySelector('#feed');
async function api(input) {
  const response = await fetch('/connections/api',input ? {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)} : {});
  if (response.status===401) { location.replace('/login'); throw Error() }
  const result = await response.json();
  if (!response.ok) throw Error(messages[result.error] || 'Consulta indisponível.');
  return result;
}
function createPanel(mode) {
  const el = document.querySelector('template').content.firstElementChild.cloneNode(true);
  const form = el.querySelector('form');
  el.querySelector('h2').textContent = mode;
  for (const [name,title] of Object.entries(fields)) {
    const label = document.createElement('label');
    label.textContent = title;
    const input = document.createElement('input');
    Object.assign(input,{name,type:'number',min:'1',step:'1',inputMode:'numeric'});
    label.append(input);
    form.append(label);
  }
  const save = document.createElement('button');
  save.textContent = 'Salvar rascunho';
  form.append(save);
  const panel = {el,form};
  form.oninput = ()=>{ panel.draft ??= panel.context };
  form.onsubmit = event=>{
    event.preventDefault();
    const limits = Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v===''?null:Number(v)]));
    const {manualStakeMinor} = limits;
    delete limits.manualStakeMinor;
    command('PROFILE',{limits,manualStakeMinor,stakeMode:manualStakeMinor===null?'BROKER_MINIMUM':'MANUAL'});
  };
  const output = el.querySelector('output'), history = el.querySelector('article');
  async function command(action,changes) {
    const alert = el.querySelector('[role=alert]');
    alert.textContent = '';
    if (action==='READ') { output.textContent='Consultando…'; history.replaceChildren() }
    try {
      const context = action==='PROFILE' ? panel.draft ?? panel.context : panel.context;
      const data = await api({...context,mode,action,changes});
      if (action==='READ') {
        output.textContent = data.balance+' '+data.currency+' · '+new Date(data.checkedAt).toLocaleTimeString('pt-BR');
        if(data.balanceChanged) alert.textContent='Saldo mudou entre consultas. Verifique o extrato.';
        for(const row of data.transactions) {
          const p = document.createElement('p');
          p.textContent = new Date(row.time*1000).toLocaleString('pt-BR')+' · '+labels[row.action]+' · '+row.amount;
          history.append(p);
        }
        if(!data.transactions.length) history.textContent='Sem lançamentos.';
      } else {
        if(action==='PROFILE') panel.draft=null;
        await refresh();
      }
    } catch(e) {
      if(action==='READ') output.textContent='';
      alert.textContent = Object.values(messages).includes(e.message)?e.message:'Serviço indisponível.';
    }
  }
  for (const b of el.querySelectorAll('[data-action]')) b.onclick=()=>command(b.dataset.action);
  document.querySelector('main').append(el);
  panels.set(mode,panel);
  return panel;
}
let sequence=0;
async function refresh(){
  const id=++sequence;
  try {
    const {accounts,boot,markets,feed:status}=await api();
    if (id!==sequence) return;
    feed.textContent='Deriv · '+status.fresh+'/'+status.total+' mercados recentes · '+(status.ready?'Coleta ativa':'Aguardando dados válidos');
    document.querySelector('#markets').replaceChildren(...markets.map(m=>{
      const row=document.createElement('p');
      row.textContent=m.market+' · '+m.n+' ticks · '+m.counts.join(' ')+' · sequência máx. '+m.max+' · χ² '+(m.chi2?.toFixed(2)??'—');
      return row;
    }));
    for (const {mode,configured,profile,control} of accounts) {
      const panel=panels.get(mode) ?? createPanel(mode);
      const {el,form}=panel;
      panel.context={boot,revision:control.revision,profileRevision:profile.revision};
      el.querySelector('strong').textContent=states[control.state];
      el.querySelector('.account').textContent=configured?'Credenciais configuradas · consulta sob demanda':'Consulta privada indisponível';
      const permissions={READ:configured,START:control.healthy&&control.state==='STOPPED',
        RESUME:control.healthy&&control.state==='PAUSED',PAUSE:control.state==='RUNNING',
        RESET:control.healthy&&control.state==='EMERGENCY_LOCK',STOP:true,EMERGENCY:true};
      for(const button of el.querySelectorAll('[data-action]')) button.disabled=!permissions[button.dataset.action];
      form.querySelector('button').disabled=control.state!=='STOPPED';
      if(!panel.draft) for(const input of form.querySelectorAll('input'))
        input.value=(input.name==='manualStakeMinor'?profile.manualStakeMinor:profile.limits[input.name])??'';
    }
  } catch {
    if(id!==sequence)return;
    feed.textContent='Servidor indisponível. Estados sem confirmação.';
    for(const {el} of panels.values()) el.querySelector('strong').textContent='Sem conexão';
  }
}
refresh();
setInterval(refresh,5000);
window.addEventListener('pagehide',()=>document.querySelectorAll('article,output').forEach(el=>el.replaceChildren()));
