import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../core/login-client.js',import.meta.url),'utf8');const runClient=env=>runInNewContext(source,env);

function fixture(){
 const els={},listeners={},timers=new Map(),calls=[],accepted=[];let i=0,emergency=0,removed=0,active=false,clock=100000;
 function el(id){return els[id]??=( {value:'',disabled:false,textContent:'',onclick:null,onsubmit:null})}
 const body={append(f){els.frame=f},classList:{add(){active=true},remove(){active=false}}};
 const document={getElementById:el,hidden:false,body,addEventListener(n,f){listeners[n]=f},createElement(){return {onload:null,src:'',contentWindow:{document:{getElementById(){return{click(){emergency++}}}},AtlasLoginVault:{accept(p){accepted.push(p)}}},remove(){removed++}}}};
 const window={addEventListener(n,f){listeners[n]=f}};
 const queue=[];const fetch=async (url,opts)=>{calls.push({url,method:opts.method||'GET'});const next=queue.shift();if(!next)throw Error('missing fixture');return await next};
 const setTimer=f=>{timers.set(++i,f);return i},clearTimer=id=>timers.delete(id);
 const D={now:()=>clock},signal={timeout:()=>({})};
 runClient({document,window,fetch,Date:D,AbortSignal:signal,setTimeout:setTimer,clearTimeout:clearTimer});
 const response=(data,status=200)=>({ok:status>=200&&status<300,status,json:async()=>data});
 const login=async()=>{el('email').value='fixture@example.invalid';el('password').value='offline-fixture-password';queue.push(response({ok:true,expires:clock+50000}));await el('login').onsubmit({preventDefault(){}});return els.frame};
 return {el,window,document,listeners,timers,calls,accepted,queue,response,login,active:()=>active,emergency:()=>emergency,removed:()=>removed,advance:n=>clock+=n};
}
test('21 terminal handshake is single-use; password field cleared',async()=>{const f=fixture(),frame=await f.login();assert.equal(f.el('password').value,'');frame.onload();assert.equal(frame.onload,null);assert.equal(f.accepted.length,1);assert.equal(f.active(),true)});
test('22 local logout invokes existing emergency action and clears iframe',async()=>{const f=fixture(),frame=await f.login();frame.onload();f.el('password').value='fixture-unsent';f.queue.push(f.response({ok:true}));await f.window.AtlasShellLogout();assert.equal(f.emergency(),1);assert.equal(f.removed(),1);assert.equal(f.el('password').value,'');assert.equal(f.active(),false);assert.equal(f.timers.size,0)});
test('23 invalid session on return locks terminal',async()=>{const f=fixture(),frame=await f.login();frame.onload();f.queue.push(f.response({},401));f.listeners.visibilitychange();await Promise.resolve();await Promise.resolve();await Promise.resolve();assert.equal(f.active(),false);assert.equal(f.emergency(),1)});
test('24 pagehide clears unsent password and invalidates pending handshake',async()=>{const f=fixture(),frame=await f.login(),stale=frame.onload;f.el('password').value='fixture-unsent';f.listeners.pagehide();stale();assert.equal(f.el('password').value,'');assert.equal(frame.onload,null);assert.equal(f.accepted.length,0);assert.equal(f.active(),false)});
test('25 logout failure stays locked and discloses revocation unconfirmed',async()=>{const f=fixture(),frame=await f.login();frame.onload();f.queue.push(f.response({},503));await f.window.AtlasShellLogout();assert.equal(f.active(),false);assert.ok(f.el('message').textContent.includes('não foi confirmada'));assert.equal(f.el('submit').disabled,false)});
test('25 expiry while loading prevents vault handshake',async()=>{const f=fixture(),frame=await f.login();f.advance(51000);f.queue.push(f.response({ok:true}));frame.onload();await Promise.resolve();await Promise.resolve();assert.equal(f.accepted.length,0);assert.equal(f.active(),false)});
test('late session-status response cannot unlock a cleared terminal',async()=>{const f=fixture(),frame=await f.login();frame.onload();let resolve;f.queue.push(new Promise(r=>resolve=r));f.listeners.visibilitychange();f.listeners.pagehide();resolve(f.response({ok:true,expires:150000}));await new Promise(r=>setImmediate(r));assert.equal(f.active(),false);assert.equal(f.accepted.length,1);assert.equal(f.removed(),1)});
test('failed session confirmation with malformed expiry locks terminal',async()=>{const f=fixture(),frame=await f.login();frame.onload();f.queue.push(f.response({ok:true,expires:'150000'}));f.listeners.visibilitychange();await new Promise(r=>setImmediate(r));assert.equal(f.active(),false);assert.equal(f.emergency(),1)});
test('duplicate submit while authenticating sends only one login request',async()=>{const f=fixture();let resolve;f.el('email').value='fixture@example.invalid';f.el('password').value='offline-fixture-password';f.queue.push(new Promise(r=>resolve=r));const a=f.el('login').onsubmit({preventDefault(){}});await f.el('login').onsubmit({preventDefault(){}});resolve(f.response({ok:true,expires:150000}));await a;assert.equal(f.calls.filter(x=>x.url==='/auth/login').length,1);assert.equal(f.el('password').value,'')});
