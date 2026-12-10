import test from 'node:test';
import assert from 'node:assert/strict';
import {createPublicWorker,publicWorkerStatus} from '../autonomous-public-worker.mjs';
const now=100000;
function fixture({occupied=false,failClose=false}={}){
 let owns=false,opened=0,closed=0,release=0,fn=null,broken=false;const logs=[];
 const lock={acquire(){if(occupied)return false;owns=true;return true;},release(){release++;owns=false;return true;}};
 const worker=createPublicWorker({lock,clock:()=>now,openRuntime(){opened++;return{start:()=>true,snapshot:()=>broken?{fault:'fixture'}:{},close(){closed++;if(failClose)throw Error('fixture');}}},schedule:f=>{fn=f;return 1},cancel:()=>{fn=null},emit:x=>logs.push(x)});
 return {worker,logs,counts:()=>({opened,closed,release,owns}),break:()=>{broken=true;fn?.();}};
}
test('explicit start only and Portuguese display without financial authorization',()=>{const f=fixture();assert.equal(f.counts().opened,0);assert.equal(f.worker.start(),true);assert.equal(f.worker.start(),false);assert.equal(f.logs[0].estado,'Inoperável');assert.equal(f.logs[0].execucaoFinanceira,'Desabilitada');assert.equal(f.worker.stop(),true);assert.deepEqual(f.counts(),{opened:1,closed:1,release:1,owns:false})});
test('occupied lock prevents runtime launch',()=>{const f=fixture({occupied:true});assert.equal(f.worker.start(),false);assert.equal(f.counts().opened,0);assert.equal(f.worker.snapshot().estado,'Armazenamento ocupado');assert.equal(f.worker.start(),false)});
test('snapshot fault shuts down and refuses restart',()=>{const f=fixture();f.worker.start();f.break();assert.equal(f.worker.snapshot().falha,true);assert.equal(f.counts().closed,1);assert.equal(f.counts().release,1);assert.equal(f.worker.start(),false)});
test('failed close preserves lock and does not restart',()=>{const f=fixture({failClose:true});f.worker.start();assert.equal(f.worker.stop(),false);assert.equal(f.counts().owns,true);assert.equal(f.counts().release,0);assert.equal(f.worker.start(),false)});
test('unknown input never emits raw internal state or secrets',()=>{const s=publicWorkerStatus({token:'secret_fixture'},{now});assert.equal(s.estado,'Inoperável');assert.equal(JSON.stringify(s).includes('secret_fixture'),false);assert.equal(s.coleta,'Não confirmada');assert.equal(s.execucaoFinanceira,'Desabilitada')});
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openAutonomousRuntime} from '../autonomous-runtime.mjs';
import {openRehearsalLock} from '../autonomous-guardian.mjs';
import {openAutonomousStorage} from '../autonomous-storage.mjs';
test('actual runtime and SQLite lock run without provider calls using a simulated public socket',()=>{
 const dir=mkdtempSync(join(tmpdir(),'atlas-public-worker-')),original=globalThis.WebSocket,logs=[];let socket;
 class Socket{constructor(url){socket=this;this.url=url;this.readyState=0;this.sent=[]}send(raw){this.sent.push(JSON.parse(raw))}close(){this.readyState=3}open(){this.readyState=1;this.onopen?.()}msg(x){this.onmessage?.({data:JSON.stringify(x)})}}
 globalThis.WebSocket=Socket;
 const a=openRehearsalLock(dir),b=openRehearsalLock(dir);let poll;
 const w=createPublicWorker({lock:a,openRuntime:()=>openAutonomousRuntime(dir),schedule:f=>{poll=f;return 1},cancel:()=>{poll=null},emit:x=>logs.push(x)});
 try{assert.equal(w.start(),true);assert.equal(b.acquire(),false);assert.match(socket.url,/\/public$/);socket.open();const markets=['R_100','R_75','R_50','R_25','R_10','RDBEAR','RDBULL'];socket.msg({msg_type:'active_symbols',active_symbols:markets.map(underlying_symbol=>({underlying_symbol}))});for(const symbol of markets)socket.msg({msg_type:'tick',tick:{symbol,quote:123.45,epoch:Math.floor(Date.now()/1000),pip_size:2}});poll();assert.equal(logs.at(-1).coleta,'Disponível');assert.equal(logs.at(-1).estado,'Pausado');assert.ok(socket.sent.every(x=>x.ticks||x.ping||x.active_symbols));assert.equal(w.stop(),true);assert.equal(b.acquire(),true);assert.equal(b.release(),true);const db=openAutonomousStorage(dir);try{assert.equal(db.counts().ticks,7);assert.equal(db.controls().paused,true);}finally{db.close();}}finally{w.stop();a.close();b.close();globalThis.WebSocket=original;rmSync(dir,{recursive:true,force:true});}
});
