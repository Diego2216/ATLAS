import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../mobile-client.js',import.meta.url),'utf8');
const flush=async()=>{for(let i=0;i<60;i++)await Promise.resolve()};
function fixture({deferHealth=false,invalidCatalog=false}={}){
 const nodes=new Map(),events={},windowEvents={},calls=[],timers=new Map();let next=0,release;
 const now=Date.now(),response=(status,payload={})=>({status,ok:status>=200&&status<300,json:async()=>payload});
 const element=()=>({hidden:false,disabled:false,textContent:'',value:'',dataset:{},children:[],replaceChildren(...v){this.children=v},append(...v){this.children.push(...v)},addEventListener(n,fn){this[n]=fn}});
 const doc={hidden:false,getElementById(id){if(!nodes.has(id))nodes.set(id,element());return nodes.get(id)},createElement:element,addEventListener(n,fn){events[n]=fn}};
 const health={schema:'atlas.mobile.health.v1',execution:'disabled',checkedAt:now,health:'OBSERVADA',feed:'INDISPONÍVEL',storage:'TEMPORÁRIO',notices:[],alerts:[],control:{schema:'atlas.public.collector.control.v1',state:'PAUSED',execution:'disabled',canCollect:false,canResume:false,persisted:true,stopConfirmed:true,storageFault:false}};
 const fetch=async path=>{calls.push(path);
  if(path==='/auth/status')return response(200,{ok:true,expires:now+3600000});
  if(path==='/mobile/queries')return response(200,{schema:'atlas.mobile.queries.v1',execution:'disabled',accountAccess:invalidCatalog,queries:[{id:'health',path:'/mobile/status'},{id:'history',path:'/mobile/history'}]});
  if(path==='/mobile/status'){if(deferHealth)return new Promise(resolve=>{release=()=>resolve(response(200,health))});return response(200,health)}
  if(path==='/mobile/history')return response(200,{schema:'atlas.mobile.history.v1',execution:'disabled',available:true,checkedAt:now,events:[]});
  throw Error('unexpected request');
 };
 runInNewContext(source,{document:doc,window:{isSecureContext:false,confirm:()=>true,addEventListener(n,fn){windowEvents[n]=fn}},navigator:{},fetch,AbortSignal:{timeout:()=>null},setTimeout:(fn,ms)=>{timers.set(++next,{fn,ms});return next},clearTimeout:id=>timers.delete(id),Date,Promise});
 return {nodes,calls,doc,events,windowEvents,timers,release:()=>release()};
}
test('observation expiry clears technical metrics and disables stop controls',async()=>{
 const f=fixture();await flush();assert.equal(f.nodes.get('dashboard').hidden,false);assert.equal(f.nodes.get('pauseCollector').disabled,false);
 const observation=[...f.timers.values()].find(x=>x.ms<=15001);assert.ok(observation);observation.fn();
 assert.equal(f.nodes.get('health').textContent,'—');assert.equal(f.nodes.get('feed').textContent,'—');assert.equal(f.nodes.get('pauseCollector').disabled,true);assert.equal(f.nodes.get('emergencyCollector').disabled,true);
});
test('session expiry hides the dashboard and clears private state',async()=>{
 const f=fixture();await flush();assert.equal(f.nodes.get('dashboard').hidden,false);
 const expiry=[...f.timers.values()].find(x=>x.ms>15001);assert.ok(expiry);expiry.fn();
 assert.equal(f.nodes.get('dashboard').hidden,true);assert.equal(f.nodes.get('auth').hidden,false);assert.equal(f.nodes.get('health').textContent,'—');assert.equal(f.nodes.get('queryList').children.length,0);
});
test('late response after page hide cannot reopen private dashboard',async()=>{
 const f=fixture({deferHealth:true});await flush();assert.ok(f.calls.includes('/mobile/status'));f.doc.hidden=true;f.events.visibilitychange();f.release();await flush();
 assert.equal(f.nodes.get('dashboard').hidden,true);assert.equal(f.nodes.get('health').textContent,'—');assert.equal(f.nodes.get('pauseCollector').disabled,true);
});
test('invalid catalog prevents all technical data queries',async()=>{
 const f=fixture({invalidCatalog:true});await flush();assert.deepEqual(f.calls,['/auth/status','/mobile/queries']);assert.equal(f.nodes.get('dashboard').hidden,true);assert.equal(f.nodes.get('auth').hidden,false);
});
