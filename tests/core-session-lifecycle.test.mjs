import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../src/beta-core061.js',import.meta.url),'utf8');
function harness(){
 let now=1800000000000;const nodes=new Map(),events={},requests=[],timers=[];
 const node=()=>({dataset:{},disabled:false,textContent:'',append(){},replaceChildren(){}});
 const $=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)};
 const Clock=class extends Date{static now(){return now}};
 const sandbox={document:{getElementById:$,createElement:node},window:{addEventListener:(n,fn)=>events[n]=fn},Date:Clock,AbortController,setTimeout:()=>1,clearTimeout(){},setInterval:fn=>timers.push(fn),fetch:(url,opts)=>new Promise((resolve,reject)=>requests.push({url,opts,resolve,reject}))};
 runInNewContext(source,sandbox);
 const response=(checkedAt=now)=>({status:200,json:async()=>({service:'atlas-core',version:'0.6.1-preview',healthy:true,execution:'disabled',storage:'ephemeral',checkedAt,phase:'idle',ready:false,markets:['R_100','R_75','R_50','R_25','R_10','RDBEAR','RDBULL'].map(market=>({market,count:0,gaps:0,age:null,quality:'empty'}))})});
 return {$,events,requests,timers,response,advance:ms=>now+=ms};
}
const flush=async()=>{for(let i=0;i<10;i++)await Promise.resolve()};
test('manual refresh becomes available after interrupted request',async()=>{const h=harness();assert.equal(h.requests.length,1);h.events.pagehide();assert.equal(h.requests[0].opts.signal.aborted,true);assert.equal(h.$('coreRefresh').disabled,false);h.events.pageshow();assert.equal(h.requests.length,1);const p=h.$('coreRefresh').onclick();assert.equal(h.requests.length,2);h.requests[1].resolve(h.response());await p;assert.equal(h.$('corePanelState').dataset.state,'pending')});
test('old interrupted response cannot overwrite new state',async()=>{const h=harness();h.events.pagehide();const p=h.$('coreRefresh').onclick();h.requests[1].reject(Error('offline'));await p;h.requests[0].resolve(h.response());await flush();assert.equal(h.$('corePanelState').dataset.state,'error');assert.equal(h.$('coreRefresh').disabled,false)});
test('restored page marks expired evidence stale without a new request',async()=>{const h=harness();h.requests[0].resolve(h.response());await flush();h.advance(60001);h.events.pageshow();assert.equal(h.$('coreTopState').textContent,'CORE ANTIGO');assert.equal(h.requests.length,1)});
test('interval only checks age; never polls the service',async()=>{const h=harness();h.requests[0].resolve(h.response());await flush();h.advance(60001);h.timers[0]();assert.equal(h.$('corePanelState').dataset.state,'stale');assert.equal(h.requests.length,1)});
test('manual refresh rejects expired server timestamp',async()=>{const h=harness();h.requests[0].resolve(h.response(1));await flush();assert.equal(h.$('corePanelState').dataset.state,'error');assert.equal(h.$('coreExport').disabled,true)});
test('duplicate refresh while busy does not issue an additional request',async()=>{const h=harness();await h.$('coreRefresh').onclick();assert.equal(h.requests.length,1)});
