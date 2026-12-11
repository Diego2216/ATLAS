import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,writeFileSync,statSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createCollectorStopControl} from '../public-collector-control.mjs';
import {collectorControlFile} from '../public-collector-control-file.mjs';
const schema='atlas.public.collector.control.v1';
function fixture(t){const dir=mkdtempSync(join(tmpdir(),'atlas-stop-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));return collectorControlFile(dir)}
test('startup defaults to paused and no automatic resume',()=>{let calls=0;const c=createCollectorStopControl({load:()=>null,save:()=>{},stop:()=>{calls++;return true}});assert.equal(c.canCollect(),false);assert.equal(c.snapshot().state,'PAUSED');assert.equal(c.confirmStopped().stopConfirmed,true);assert.equal(calls,1);assert.equal(c.snapshot().canResume,false)});
test('emergency persists through controller recreation',t=>{const f=fixture(t),a=createCollectorStopControl({...f,stop:()=>true});assert.equal(a.request('emergency').persisted,true);const b=createCollectorStopControl({...f,stop:()=>true});assert.equal(b.snapshot().state,'EMERGENCY');assert.equal(b.snapshot().revision,1);assert.equal(b.canCollect(),false)});
test('pause cannot downgrade emergency',t=>{const f=fixture(t),a=createCollectorStopControl({...f,stop:()=>true});a.request('emergency');assert.equal(a.request('pause').state,'EMERGENCY');assert.equal(f.load().revision,2)});
test('invalid action cannot trigger stop or storage',()=>{const c=createCollectorStopControl({load:()=>null,save:()=>assert.fail(),stop:()=>assert.fail()});assert.throws(()=>c.request('resume'));assert.equal(c.snapshot().revision,0)});
test('save failure keeps stop latch and attempts stop',()=>{let calls=0;const c=createCollectorStopControl({load:()=>null,save:()=>{throw Error('disk')},stop:()=>{calls++;return true}});const p=c.request('pause');assert.equal(p.state,'EMERGENCY');assert.equal(p.persisted,false);assert.equal(p.storageFault,true);assert.equal(p.stopConfirmed,true);assert.equal(calls,1);assert.equal(c.canCollect(),false)});
test('failed stop is never reported confirmed',()=>{const c=createCollectorStopControl({load:()=>null,save:()=>{},stop:()=>{throw Error('feed')}});const p=c.request('emergency');assert.equal(p.stopConfirmed,false);assert.equal(p.persisted,true)});
test('corrupt state fails closed',()=>{const c=createCollectorStopControl({load:()=>({schema,state:'ACTIVE',revision:1}),save:()=>{},stop:()=>true});assert.equal(c.snapshot().state,'EMERGENCY');assert.equal(c.snapshot().storageFault,true);assert.equal(c.canCollect(),false)});
test('revision overflow is blocked',()=>{const c=createCollectorStopControl({load:()=>({schema,state:'PAUSED',revision:Number.MAX_SAFE_INTEGER}),save:()=>assert.fail(),stop:()=>true});const p=c.request('pause');assert.equal(p.persisted,false);assert.equal(p.state,'EMERGENCY')});
test('marker uses private file and invalid marker rejected',t=>{const dir=mkdtempSync(join(tmpdir(),'atlas-stop-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));const f=collectorControlFile(dir),p=join(dir,'atlas-public-collector-stop.json');f.save({schema,state:'PAUSED',revision:1});assert.equal(statSync(p).mode&0o077,0);writeFileSync(p,'invalid');assert.throws(()=>f.load())});
test('stop false is not a confirmation',()=>{const c=createCollectorStopControl({load:()=>null,save:()=>{},stop:()=>false});assert.equal(c.request('pause').stopConfirmed,false)});
