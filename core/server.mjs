import {marketWindow} from './market-window.mjs';
import {feedReady} from './readiness.mjs';
import {createDerivReader} from './deriv-reader.mjs';
import {createCenter} from './connection-center.mjs';
import { createServer } from 'node:http';
import { randomUUID,randomBytes,createHash,timingSafeEqual } from 'node:crypto';
import { openStore,MARKETS } from './store.mjs';
import { createAdmin } from './admin.mjs';
import { createLogin } from './login.mjs';
import { fileURLToPath } from 'node:url';
import '../src/deriv-config.js';
import '../src/public-feed.js';
const env=process.env,preview=env.ATLAS_EPHEMERAL_PREVIEW==='1',dir=env.ATLAS_DATA_DIR,secret=env.ATLAS_CORE_READ_KEY||(preview?randomBytes(32).toString('hex'):undefined),port=Number(env.PORT??8080),host=env.HOST??'127.0.0.1',retention=Number(env.ATLAS_RETENTION_DAYS??7);
if(!dir||typeof secret!=='string'||secret.length<32||secret.length>512||!Number.isInteger(port)||port<1||port>65535||!Number.isInteger(retention)||retention<1||retention>90)throw Error('ATLAS_DATA_DIR, ATLAS_CORE_READ_KEY and valid runtime configuration required');
const digest=s=>createHash('sha256').update(s).digest(),expected=digest(secret),session=randomUUID(),store=openStore(dir);
store.begin(session);let closing=false,fault=false,retryAt=0,lastPhase=null,lastLabel=null,lastPrune=0,lastRejectedLog=0;
const safeLabel=v=>typeof v==='string'?v.replace(/[^\p{L}\p{N} .()·:/_-]/gu,'').slice(0,120):'unknown';
function fail(){if(fault)return;fault=true;console.error('ATLAS collector storage failure; data collection stopped');try{feed.stop()}catch{}}
function log(kind,market,detail){if(fault)return;try{store.log(session,kind,market,detail)}catch{fail()}}
const feed=new globalThis.AtlasPublicFeed(MARKETS,{onStatus(label){
 if(closing||fault)return;
 if(lastPhase!==feed.phase||lastLabel!==label){lastPhase=feed.phase;lastLabel=label;log('feed_state',null,safeLabel(label));}
 if(feed.phase==='idle'&&!feed.wanted)retryAt=Date.now()+60000;
},onTick(t){
 if(closing||fault)return;try{const x=store.record(t,session,feed.gen);if(!x.accepted&&Date.now()-lastRejectedLog>10000){lastRejectedLog=Date.now();log('tick_rejected',t.symbol,x.reason)}}catch{fail()}
}});
function allowed(req){const a=req.headers.authorization;if(typeof a!=='string'||a.length>1024||!a.startsWith('Bearer '))return false;return timingSafeEqual(digest(a.slice(7)),expected)}
function json(res,code,body){const data=JSON.stringify(body);res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"});res.end(data)}
function readyNow(markets){
 return feedReady({healthy:!closing&&!fault,phase:feed.phase,markets}) && markets.every(m=>{
  const row=store.history(m.market,1)[0];
  return row?.session===session && row.generation===feed.gen
 })
}
function snapshot(){const markets=store.status();return{phase:feed.phase,rtt:feed.rtt,ready:readyNow(markets),markets,execution:'disabled',storage:'sqlite',retention}}
const admin=preview?null:createAdmin({dir,env,snapshot});
const reader=createDerivReader(env);
const center=createCenter({reader,statistics:()=>MARKETS.map(market=>({
 market,...marketWindow(store.history(market,100),session,feed.gen)
})),health(){
 const {phase,ready,markets}=snapshot();
 return {phase,ready,fresh:markets.filter(m=>m.quality==='fresh').length,total:markets.length}
}});
const login=createLogin(env,fileURLToPath(new URL('../',import.meta.url)),{center});
const FRONT_ORIGIN='https://atlas-synthetic-intelligence.onrender.com';
function publicHealth(){const markets=preview?store.status():[];return{service:'atlas-core',version:'0.6.1-preview',healthy:!fault,execution:'disabled',storage:preview?'ephemeral':'configured',checkedAt:Date.now(),...(preview?{phase:feed.phase,ready:readyNow(markets),markets:markets.map(m=>({market:m.market,count:m.count,quality:m.quality,gaps:m.gaps,age:m.age}))}:{})}}
const server=createServer(async(req,res)=>{
 try{const url=new URL(req.url,'http://localhost');if(login&&await login.handle(req,res,url))return;if(admin&&await admin.handle(req,res,url))return;if(req.method!=='GET'){res.setHeader('Allow','GET');json(res,405,{error:'read_only'});return}const u=new URL(req.url,'http://localhost');
 if(u.pathname==='/readyz'){const {ready}=snapshot();json(res,ready?200:503,{ready,execution:'disabled'});return}
 if(u.pathname==='/healthz'){res.setHeader('Vary','Origin');if(preview&&req.headers.origin===FRONT_ORIGIN)res.setHeader('Access-Control-Allow-Origin',FRONT_ORIGIN);json(res,fault?503:200,publicHealth());return}
 if(!allowed(req)){json(res,401,{error:'unauthorized'});return}
 if(fault){json(res,503,{error:'storage_fault'});return}
 if(u.pathname==='/v1/status'){json(res,200,{session,...snapshot()});return}
 if(u.pathname==='/v1/events'){json(res,200,{events:store.events(100)});return}
 const path=u.pathname.match(/^\/v1\/markets\/([A-Z0-9_]+)$/);
 if(path&&MARKETS.includes(path[1])){const n=Number(u.searchParams.get('limit')??300);if(!Number.isInteger(n)||n<1||n>10000){json(res,400,{error:'invalid_limit'});return}json(res,200,{market:path[1],rows:store.history(path[1],n),source:'public'});return}
 json(res,404,{error:'not_found'});
 }catch{json(res,500,{error:'internal_error'})}
});
server.requestTimeout=10000;server.headersTimeout=10000;server.keepAliveTimeout=5000;server.maxHeadersCount=40;
const timer=setInterval(()=>{if(closing||fault)return;try{center.tick();admin?.tick().catch(()=>{});const now=Date.now();if(now-lastPrune>=86400000){store.prune(retention);lastPrune=now}if(feed.phase==='idle'&&!feed.wanted&&now>=retryAt)feed.connect()}catch{fail()}},5000);
function shutdown(){if(closing)return;closing=true;reader.close();clearInterval(timer);feed.stop();server.close(()=>{try{admin?.close();store.end(session);store.close()}finally{process.exit(0)}});setTimeout(()=>process.exit(1),10000).unref()}
process.on('SIGTERM',shutdown);process.on('SIGINT',shutdown);server.on('error',()=>{console.error('ATLAS HTTP startup failed');shutdown()});
server.listen(port,host,()=>{console.log('ATLAS Core read-only collector listening');feed.connect()});
