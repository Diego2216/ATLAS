// Explicit live check. Never loaded by the offline suite or the server.
import '../src/deriv-config.js';
import '../src/public-feed.js';
import {openStore,MARKETS} from '../core/store.mjs';
import {feedReady} from '../core/readiness.mjs';
import {marketWindow} from '../core/market-window.mjs';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';

const dir=mkdtempSync(join(tmpdir(),'atlas-public-'));
const session=randomUUID();
const store=openStore(dir);
store.begin(session);
let completed=false;
const feed=new globalThis.AtlasPublicFeed(MARKETS,{onStatus(){},onTick(tick){
  if(completed)return;
  store.record(tick,session,feed.gen);
  if(feedReady({healthy:true,phase:feed.phase,markets:store.status()}) &&
     MARKETS.every(m=>marketWindow(store.history(m,3),session,feed.gen).n===3))finish(true);
}});
const timer=setTimeout(()=>finish(false),45000);
function finish(ready){
  if(completed)return;
  completed=true;
  clearTimeout(timer);
  const markets=store.status().map(({market,count,gaps,quality})=>({market,count,gaps,quality}));
  feed.stop();
  store.end(session);
  store.close();
  rmSync(dir,{recursive:true,force:true});
  console.log(JSON.stringify({ready,markets,execution:'disabled'}));
  process.exitCode=ready?0:1;
}
process.once('SIGINT',()=>finish(false));
feed.connect();
