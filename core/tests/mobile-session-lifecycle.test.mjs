import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../mobile-client.js',import.meta.url),'utf8');
const flush=async()=>{for(let i=0;i<40;i++)await Promise.resolve()};
function fixture({deferred=false,logoutFails=true}={}){
 const nodes=new Map(),events={},windowEvents={},calls=[];let resolveLogout,logged=true,allowLogin=true;
 const response=(status,payload={})=>({status,ok:status>=200&&status<300,json:async()=>payload});
 const element=()=>({hidden:false,disabled:false,textContent:'',value:'',dataset:{},children:[],replaceChildren(...v){this.children=v},append(...v){this.children.push(...v)},addEventListener(n,fn){this[n]=fn}});
 const doc={hidden:false,getElementById(id){if(!nodes.has(id))nodes.set(id,element());return nodes.get(id)},createElement:element,addEventListener(n,fn){events[n]=fn}};
 const now=Date.now(),catalog={schema:'atlas.mobile.queries.v1',execution:'disabled',accountAccess:false,queries:[{id:'health',path:'/mobile/status'},{id:'history',path:'/mobile/history'}]};
 const fetch=async(path)=>{calls.push(path);
  if(path==='/auth/status')return logged?response(200,{ok:true,expires:now+3600000}):response(401);
  if(path==='/mobile/queries')return response(200,catalog);
  if(path==='/mobile/status')return response(200,{schema:'atlas.mobile.health.v1',execution:'disabled',checkedAt:now,health:'OBSERVADA',feed:'INDISPONÍVEL',storage:'TEMPORÁRIO',notices:[],alerts:[]});
  if(path==='/mobile/history')return response(200,{schema:'atlas.mobile.history.v1',execution:'disabled',available:true,checkedAt:now,events:[]});
  if(path==='/auth/logout'){if(deferred)return new Promise(resolve=>{resolveLogout=()=>resolve(response(logoutFails?503:200))});if(!logoutFails)logged=false;return response(logoutFails?503:200)}
  if(path==='/auth/login'){if(allowLogin){logged=true;return response(200)}return response(401)}
  throw Error('unexpected request');
 };
 runInNewContext(source,{document:doc,window:{isSecureContext:false,confirm:()=>true,addEventListener(n,fn){windowEvents[n]=fn}},navigator:{},fetch,AbortSignal:{timeout:()=>null},setTimeout:()=>1,clearTimeout:()=>{},Date,Promise});
 const submit=()=>{doc.getElementById('email').value='fixture@example.invalid';doc.getElementById('password').value='fixture-only-password';return doc.getElementById('login').submit({preventDefault(){}})};
 const revisit=()=>{doc.hidden=true;events.visibilitychange();doc.hidden=false;events.visibilitychange();windowEvents.pageshow({persisted:true})};
 return {nodes,calls,doc,submit,revisit,logout:()=>doc.getElementById('logout').onclick(),finishLogout:()=>resolveLogout(),denyLogin:()=>{allowLogin=false}};
}
test('failed logout never silently reopens a session on visibility or pageshow',async()=>{
 const f=fixture();await flush();assert.equal(f.nodes.get('dashboard').hidden,false);await f.logout();const before=f.calls.length;f.revisit();await flush();assert.equal(f.calls.length,before);assert.equal(f.nodes.get('dashboard').hidden,true);
});
test('pending logout blocks manual login and automatic refresh',async()=>{
 const f=fixture({deferred:true});await flush();const pending=f.logout();const before=f.calls.length;f.revisit();await f.submit();await flush();assert.equal(f.calls.length,before);assert.equal(f.nodes.get('enter').disabled,true);f.finishLogout();await pending;assert.equal(f.nodes.get('enter').disabled,false);
});
test('failed explicit login preserves local logout latch',async()=>{
 const f=fixture();await flush();await f.logout();f.denyLogin();await f.submit();const before=f.calls.length;f.revisit();await flush();assert.equal(f.calls.length,before);assert.equal(f.nodes.get('dashboard').hidden,true);
});
test('successful explicit login unlocks the local session latch',async()=>{
 const f=fixture({logoutFails:false});await flush();await f.logout();await f.submit();await flush();assert.equal(f.nodes.get('dashboard').hidden,false);assert.equal(f.calls.filter(x=>x==='/auth/login').length,1);
});
