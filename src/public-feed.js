'use strict';
window.AtlasPublicFeed=class{
constructor(symbols,{onTick,onStatus}){this.symbols=new Set(symbols);this.onTick=onTick;this.onStatus=onStatus;this.ws=null;this.gen=0;this.last=new Map();this.lastArrival=0;this.timer=null;this.request=0}
stop(){this.gen++;clearInterval(this.timer);this.timer=null;const ws=this.ws;this.ws=null;if(ws){ws.onclose=ws.onerror=ws.onmessage=ws.onopen=null;ws.close()}this.last.clear();this.onStatus('Desconectado')}
connect(){this.stop();const g=this.gen;let ws;try{ws=new WebSocket('wss://api.derivws.com/trading/v1/options/ws/public')}catch{this.onStatus('Falha ao abrir conexão');return}this.ws=ws;this.lastArrival=Date.now();this.onStatus('Conectando');const current=()=>this.ws===ws&&this.gen===g;
const fail=label=>{if(current()){this.stop();this.onStatus(label)}};
ws.onopen=()=>{if(!current())return;this.onStatus('Aguardando catálogo');ws.send(JSON.stringify({active_symbols:'brief',req_id:++this.request}))};
ws.onmessage=e=>{if(!current())return;let msg;try{msg=JSON.parse(e.data)}catch{return}if(msg.error){fail('API: solicitação rejeitada');return}
if(msg.msg_type==='active_symbols'){const found=(msg.active_symbols||[]).map(s=>s.underlying_symbol).filter(s=>this.symbols.has(s));if(!found.length){fail('Nenhum mercado compatível');return}this.onStatus('Aguardando ticks ('+found.length+' mercados)');for(const s of found)ws.send(JSON.stringify({ticks:s,subscribe:1,req_id:++this.request}));return}
if(msg.msg_type!=='tick')return;const t=msg.tick;if(!t||!this.symbols.has(t.symbol)||typeof t.quote!=='number'||!Number.isFinite(t.quote)||!Number.isInteger(t.epoch)||!Number.isInteger(t.pip_size)||t.pip_size<0||t.pip_size>10)return;
const prev=this.last.get(t.symbol);if(prev!==undefined&&t.epoch<=prev)return;this.last.set(t.symbol,t.epoch);const quote=t.quote.toFixed(t.pip_size),d=Number(quote.slice(-1));if(!Number.isInteger(d))return;this.lastArrival=Date.now();this.onStatus('Recebendo ticks públicos');this.onTick({symbol:t.symbol,d,epoch:t.epoch,quote})};
ws.onerror=()=>fail('Erro de conexão');ws.onclose=()=>fail('Conexão encerrada');this.timer=setInterval(()=>{if(current()&&Date.now()-this.lastArrival>20000)fail('Feed sem atualização — reconecte manualmente')},2000)}
};