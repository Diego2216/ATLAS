import test from 'node:test';
import assert from 'node:assert/strict';
import { createPublicResearchSession } from '../autonomous-feed.mjs';
const markets=['R_100','R_75','R_50','R_25','R_10','RDBEAR','RDBULL'];
class Socket {
  constructor(url){this.url=url;this.sent=[];this.readyState=0;Socket.latest=this;}
  send(raw){this.sent.push(JSON.parse(raw));}
  close(){this.readyState=3;}
  open(){this.readyState=1;this.onopen?.();}
  msg(x){this.onmessage?.({data:JSON.stringify(x)});}
}
function fixture(fn){const original=globalThis.WebSocket;globalThis.WebSocket=Socket;let now=Date.now();const s=createPublicResearchSession({clock:()=>now});
  const start=()=>{s.start();const ws=Socket.latest;ws.open();ws.msg({msg_type:'active_symbols',active_symbols:markets.map(underlying_symbol=>({underlying_symbol}))});return ws;};
  const tick=(ws,symbol,epoch=Math.floor(now/1000))=>ws.msg({msg_type:'tick',tick:{symbol,quote:123.45,epoch,pip_size:2}});
  try{fn({s,start,tick,advance:n=>{now+=n},epoch:()=>Math.floor(now/1000)});}finally{s.stop();globalThis.WebSocket=original;}}
test('public endpoint and only market subscription or ping messages',()=>fixture(({s,start})=>{const ws=start();assert.equal(ws.url,'wss://api.derivws.com/trading/v1/options/ws/public');assert.equal(ws.sent.filter(x=>x.ticks).length,7);assert.ok(ws.sent.every(x=>x.active_symbols||x.ping||x.ticks));assert.equal(s.start(),false);assert.equal(s.snapshot().execution,'disabled');}));
test('requires valid current-generation tick for every market',()=>fixture(({s,start,tick})=>{const ws=start();for(const m of markets.slice(0,6))tick(ws,m);assert.equal(s.snapshot().feedReady,false);tick(ws,markets[6]);assert.equal(s.snapshot().state,'RESEARCH_READY');}));
test('source timestamp freshness and duplicate protection',()=>fixture(({s,start,tick,epoch})=>{const ws=start();tick(ws,markets[0],epoch()-10);assert.equal(s.snapshot().markets[0].count,0);tick(ws,markets[0],epoch());tick(ws,markets[0],epoch());assert.equal(s.snapshot().markets[0].count,1);}));
test('old and future source timestamps cannot establish readiness',()=>fixture(({s,start,tick,epoch})=>{const ws=start();for(const m of markets)tick(ws,m,epoch()+10);assert.equal(s.snapshot().feedReady,false);assert.ok(s.snapshot().markets.every(m=>m.count===0));}));
test('market freshness expires without ticks',()=>fixture(({s,start,tick,advance})=>{const ws=start();for(const m of markets)tick(ws,m);assert.equal(s.snapshot().feedReady,true);advance(6000);assert.equal(s.snapshot().feedReady,false);}));
test('socket failure invalidates readiness and previous generation callbacks',()=>fixture(({s,start,tick,epoch})=>{const ws=start();for(const m of markets)tick(ws,m);const old=ws.onmessage;ws.onclose({code:1006});assert.equal(s.snapshot().connectionPhase,'retry');assert.equal(s.snapshot().feedReady,false);old({data:JSON.stringify({msg_type:'tick',tick:{symbol:markets[0],quote:123.45,epoch:epoch()+1,pip_size:2}})});assert.ok(s.snapshot().markets.every(m=>m.count===0));}));
test('stop clears subscription state and manual restart needs all new ticks',()=>fixture(({s,start,tick})=>{const ws=start();for(const m of markets)tick(ws,m);s.stop();assert.equal(ws.readyState,3);assert.equal(s.snapshot().connectionPhase,'idle');assert.equal(s.snapshot().feedReady,false);const next=start();assert.notEqual(ws,next);tick(next,markets[0]);assert.equal(s.snapshot().feedReady,false);}));
test('pause survives feed restart within process and has no execution capability',()=>fixture(({s,start,tick})=>{s.pauseResearch();let ws=start();for(const m of markets)tick(ws,m);assert.equal(s.snapshot().state,'PAUSED');s.stop();ws=start();for(const m of markets)tick(ws,m);assert.equal(s.snapshot().state,'PAUSED');s.resumeResearch();assert.equal(s.snapshot().state,'RESEARCH_READY');assert.equal(s.buy,undefined);}));
