import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openStore,MARKETS} from '../store.mjs';
import {feedReady} from '../readiness.mjs';
function fixture(t){const dir=mkdtempSync(join(tmpdir(),'atlas-ready-'));let store=openStore(dir);t.after(()=>{try{store.close()}finally{rmSync(dir,{recursive:true,force:true})}});return{get store(){return store},reopen(){store.close();store=openStore(dir)}}}
const epoch=()=>Math.floor(Date.now()/1000)-10;
const tick=(symbol,at)=>({symbol,epoch:at,d:7,quote:'12.7'});
const ready=(store,now=Date.now(),phase='live')=>feedReady({healthy:true,phase,markets:store.status(now)});
test('real SQLite snapshot requires all seven markets and a live feed',t=>{const {store}=fixture(t),at=epoch();assert.equal(ready(store),false);for(const m of MARKETS.slice(0,6))assert.equal(store.record(tick(m,at),'offline',1).accepted,true);assert.equal(ready(store),false);assert.equal(store.record(tick(MARKETS[6],at),'offline',1).accepted,true);assert.equal(ready(store),true);assert.equal(ready(store,Date.now(),'retry'),false);assert.equal(ready(store,Date.now()+6000),false)});
test('persisted gap counters and duplicate rejection survive reopen',t=>{const f=fixture(t),at=epoch();for(const m of MARKETS)assert.equal(f.store.record(tick(m,at),'offline',1).accepted,true);assert.equal(f.store.record(tick(MARKETS[0],at+4),'offline',1).gap,true);assert.equal(f.store.record(tick(MARKETS[0],at+4),'offline',1).accepted,false);f.reopen();const row=f.store.status().find(m=>m.market===MARKETS[0]);assert.equal(row.count,2);assert.equal(row.gaps,1);assert.equal(ready(f.store),true)});
