import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../mobile-sw.js',import.meta.url),'utf8');
function fixture({offline=false}={}){
 const handlers=new Map(),calls=[],life=[];const origin='https://fixture.example.invalid';
 const result={status:200};
 const self={location:{origin},addEventListener:(name,fn)=>handlers.set(name,fn),skipWaiting:async()=>life.push('skipWaiting'),clients:{claim:async()=>life.push('claim')}};
 runInNewContext(source,{self,URL,fetch:async(request,options)=>{calls.push({request,cache:options.cache});if(offline)throw Error('fixture offline');return result}});
 function dispatch(url,method='GET'){const request={url,method};let response;handlers.get('fetch')({request,respondWith:p=>{response=p}});return {request,response}}
 return {handlers,calls,life,origin,result,dispatch};
}
test('worker registers only installation activation and fetch handlers',async()=>{
 const f=fixture();assert.deepEqual([...f.handlers.keys()],['install','activate','fetch']);
 for(const name of ['install','activate']){let pending;f.handlers.get(name)({waitUntil:p=>{pending=p}});await pending}
 assert.deepEqual(f.life,['skipWaiting','claim']);assert.equal(f.calls.length,0);
});
test('same-origin Mobile requests preserve request identity and bypass HTTP cache',async()=>{
 const f=fixture();for(const [path,method] of [['/mobile/','GET'],['/mobile/status','GET'],['/mobile/control','POST']]){const x=f.dispatch(f.origin+path,method);assert.equal(await x.response,f.result);assert.equal(f.calls.at(-1).request,x.request);assert.equal(f.calls.at(-1).cache,'no-store')}
 assert.equal(f.calls.length,3);
});
test('worker does not intercept external origins or unrelated local paths',()=>{
 const f=fixture();for(const url of ['https://other.example.invalid/mobile/status',f.origin+'/auth/status',f.origin+'/terminal',f.origin+'/mobile-extra/status'])assert.equal(f.dispatch(url).response,undefined);assert.equal(f.calls.length,0);
});
test('offline private request rejects without synthetic or cached fallback',async()=>{
 const f=fixture({offline:true});await assert.rejects(f.dispatch(f.origin+'/mobile/history').response,/fixture offline/);assert.equal(f.calls.length,1);assert.equal(f.calls[0].cache,'no-store');
});
