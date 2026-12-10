// Round 008: public-only transport adapter, no account authentication or execution.
import '../src/deriv-config.js';
import '../src/public-feed.js';
import { createResearchEngine } from './autonomous-engine.mjs';
const MARKETS = Object.freeze(['R_100','R_75','R_50','R_25','R_10','RDBEAR','RDBULL']);
export function createPublicResearchSession({clock=Date.now,onAcceptedTick=()=>{}}={}) {
  if(typeof onAcceptedTick!=='function')throw Error('Invalid tick sink');
  let running=false, paused=false, generation=-1,fault=null;
  const rows=new Map();
  const now=()=>{const t=clock();if(!Number.isSafeInteger(t)||t<=0)throw Error('Invalid clock');return t;};
  const feed=new globalThis.AtlasPublicFeed(MARKETS,{onStatus(){syncGeneration();},onTick(t){
    syncGeneration();if(!running||!MARKETS.includes(t.symbol))return;
    const at=now(), previous=rows.get(t.symbol);
    if(!Number.isSafeInteger(t.epoch)||t.epoch<=0||t.epoch*1000>at+2000||at-t.epoch*1000>5000||
       (previous&&(t.epoch<=previous.epoch||at<previous.at)))return;
    const gap=previous&&(t.epoch-previous.epoch>3||at-previous.at>15000);
    try{onAcceptedTick({market:t.symbol,epoch:t.epoch,digit:t.d,quote:t.quote});}catch{fault='tick_sink_fault';stop();return;}
    rows.set(t.symbol,{epoch:t.epoch,at,count:(previous?.count??0)+1,gaps:(previous?.gaps??0)+(gap?1:0)});
  }});
  function syncGeneration(){if(generation!==feed.gen){rows.clear();generation=feed.gen;}}
  function start(){if(fault)return false;if(running&&feed.wanted)return false;running=true;rows.clear();feed.connect();syncGeneration();return true;}
  function stop(){running=false;feed.stop();rows.clear();syncGeneration();}
  function snapshot(){
    syncGeneration();const at=now();
    const markets=MARKETS.map(market=>{const r=rows.get(market),age=r&&at>=r.at?Math.max(at-r.at,at-r.epoch*1000,0):null;
      return {market,count:r?.count??0,gaps:r?.gaps??0,age,quality:age===null?'empty':age<=5000?'fresh':age<=15000?'delayed':'stale'};});
    // Evaluate the current projection once, without preserving a prior ready result on disconnect.
    const engine=createResearchEngine({clock:()=>at});
    engine.observe({checkedAt:at,healthy:running&&feed.wanted,phase:running?feed.phase:'idle',markets});
    if(paused)engine.pause();
    return {...engine.snapshot(),connectionPhase:running?feed.phase:'idle',generation,attempts:feed.attempts,source:'public',fault};
  }
  return Object.freeze({start,stop,snapshot,pauseResearch(){paused=true;},resumeResearch(){paused=false;}});
}
