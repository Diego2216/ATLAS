import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openAutonomousRuntime} from '../autonomous-runtime.mjs';
import {openAutonomousStorage} from '../autonomous-storage.mjs';
const markets=['R_100','R_75','R_50','R_25','R_10','RDBEAR','RDBULL'];
class Socket{
 constructor(url){this.url=url;this.readyState=0;this.sent=[];Socket.latest=this;}
 send(raw){this.sent.push(JSON.parse(raw));}
 close(){this.readyState=3;}
 open(){this.readyState=1;this.onopen?.();}
 msg(x){this.onmessage?.({data:JSON.stringify(x)});}
}
function fixture(fn){
 const dir=mkdtempSync(join(tmpdir(),'atlas-runtime-')),original=globalThis.WebSocket;globalThis.WebSocket=Socket;
 let now=Date.now(),poll=null;
 const open=()=>openAutonomousRuntime(dir,{clock:()=>now,schedule:f=>{poll=f;return 1;},cancel:()=>{poll=null;}});
 let r=open();
 const connect=()=>{r.start();const ws=Socket.latest;ws.open();ws.msg({msg_type:'active_symbols',active_symbols:markets.map(underlying_symbol=>({underlying_symbol}))});return ws;};
 const tick=(ws,symbol,quote=123.45)=>ws.msg({msg_type:'tick',tick:{symbol,quote,epoch:Math.floor(now/1000),pip_size:2}});
 try{fn({get r(){return r},connect,tick,dir,clock:()=>now,advance:n=>{now+=n;poll?.();},reopen(){r.close();r=open();}});}finally{r.close();globalThis.WebSocket=original;rmSync(dir,{recursive:true,force:true});}
}
test('integrated runtime starts blocked, no financial methods',()=>fixture(f=>{const s=f.r.snapshot();assert.equal(s.collector.state,'STOPPED');assert.equal(s.controls.paused,true);assert.equal(s.guardian.canExecute,false);assert.equal(s.session.state,'UNBOUND');assert.equal(f.r.buy,undefined);}));
test('public feed writes seven ticks to SQLite while Guardian remains blocked',()=>fixture(f=>{const ws=f.connect();for(const m of markets)f.tick(ws,m);const s=f.r.snapshot();assert.equal(s.collector.state,'COLLECTING');assert.equal(s.counts.ticks,7);assert.equal(s.guardian.state,'BLOCKED');assert.equal(s.execution,'disabled');assert.ok(ws.sent.every(x=>x.ticks||x.ping||x.active_symbols));}));
test('reopen preserves stored ticks, but not ready feed or consent',()=>fixture(f=>{const ws=f.connect();for(const m of markets)f.tick(ws,m);f.reopen();const s=f.r.snapshot();assert.equal(s.counts.ticks,7);assert.equal(s.collector.feedReady,false);assert.equal(s.session.consentValid,false);assert.equal(s.guardian.canExecute,false);}));
test('persisted pending and emergency visible but not cleared',()=>fixture(f=>{const db=openAutonomousStorage(f.dir,{clock:f.clock});try{db.recordPending({id:'fixture',account:'DOT1',cost:35});db.emergency();}finally{db.close();}const s=f.r.snapshot();assert.equal(s.counts.pending,1);assert.equal(s.controls.emergency,true);assert.equal(s.reconciliation.reviewed,1);assert.equal(s.reconciliation.canResume,false);f.reopen();assert.equal(f.r.snapshot().controls.emergency,true);}));
test('persisted conflicting tick stops transport and supervisor without auto-retry',()=>fixture(f=>{const db=openAutonomousStorage(f.dir,{clock:f.clock});try{db.recordTick({market:markets[0],epoch:Math.floor(f.clock()/1000),digit:4,quote:'123.44'});}finally{db.close();}const ws=f.connect();f.tick(ws,markets[0]);assert.equal(ws.readyState,3);const s=f.r.snapshot();assert.equal(s.collector.state,'FAULT');assert.equal(s.collector.feedReady,false);assert.equal(s.counts.ticks,1);assert.equal(f.r.start(),false);f.advance(120000);assert.equal(f.r.snapshot().collector.state,'FAULT');}));
test('recovery window rebuilds in a new generation without clearing persisted history or safety',()=>fixture(f=>{let ws=f.connect();for(const m of markets)f.tick(ws,m);assert.equal(f.r.snapshot().recovery.windowReady,false);f.advance(1000);for(const m of markets)f.tick(ws,m);let s=f.r.snapshot();assert.equal(s.recovery.windowReady,true);assert.equal(s.counts.ticks,14);const generation=s.recovery.generation;f.r.stop();assert.equal(f.r.snapshot().recovery.windowReady,false);f.advance(1000);ws=f.connect();for(const m of markets)f.tick(ws,m);assert.equal(f.r.snapshot().recovery.windowReady,false);f.advance(1000);for(const m of markets)f.tick(ws,m);s=f.r.snapshot();assert.equal(s.recovery.windowReady,true);assert.ok(s.recovery.generation>generation);assert.equal(s.counts.ticks,28);assert.equal(s.recovery.canResume,false);assert.equal(s.controls.paused,true);assert.equal(s.session.consentValid,false);assert.equal(s.guardian.canExecute,false);}));
