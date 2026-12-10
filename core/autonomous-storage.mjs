// Round 011: private durable records for public ticks and synthetic DEMO reconciliation fixtures.
// No broker client, credentials, order dispatch, or automatic resume.
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import {join,isAbsolute} from 'node:path';
import {MARKETS} from './store.mjs';
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,128}$/.test(x);
const stamp=x=>Number.isSafeInteger(x)&&x>0;
const money=x=>Number.isSafeInteger(x)&&x>=0&&x<=100000000;
export function openAutonomousStorage(dir,{clock=Date.now}={}){
 if(typeof dir!=='string'||!isAbsolute(dir))throw Error('Absolute private data directory required');
 mkdirSync(dir,{recursive:true,mode:0o700});
 const db=new DatabaseSync(join(dir,'autonomous.sqlite'));
 try{
 db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS public_ticks(market TEXT NOT NULL, epoch INTEGER NOT NULL, arrival INTEGER NOT NULL,digit INTEGER NOT NULL CHECK(digit BETWEEN 0 AND 9),quote TEXT NOT NULL,PRIMARY KEY(market,epoch));
 CREATE TABLE IF NOT EXISTS demo_journal(id TEXT PRIMARY KEY, account TEXT NOT NULL, state TEXT NOT NULL CHECK(state IN ('pending','settled')), cost INTEGER NOT NULL, profit INTEGER, created_at INTEGER NOT NULL, settled_at INTEGER, contract_id TEXT,UNIQUE(account,contract_id));
 CREATE TABLE IF NOT EXISTS controls(id INTEGER PRIMARY KEY CHECK(id=1),paused INTEGER NOT NULL CHECK(paused IN(0,1)),emergency INTEGER NOT NULL CHECK(emergency IN(0,1)),revision INTEGER NOT NULL);
 INSERT OR IGNORE INTO controls VALUES(1,1,0,0);`);
 }catch(e){db.close();throw e;}
 const now=()=>{const t=clock();if(!stamp(t))throw Error('Invalid clock');return t;};
 function tx(fn){db.exec('BEGIN IMMEDIATE');try{const v=fn();db.exec('COMMIT');return v;}catch(e){try{db.exec('ROLLBACK');}catch{}throw e;}}
 function recordTick(t){
  const at=now();
  if(!MARKETS.includes(t?.market)||!stamp(t.epoch)||!Number.isInteger(t.digit)||t.digit<0||t.digit>9||
    typeof t.quote!=='string'||!/^-?\d{1,20}(?:\.\d{1,10})?$/.test(t.quote)||Number(t.quote.slice(-1))!==t.digit||
    t.epoch*1000>at+2000||at-t.epoch*1000>5000)throw Error('Invalid public tick');
  return tx(()=>{const prior=db.prepare('SELECT digit,quote FROM public_ticks WHERE market=? AND epoch=?').get(t.market,t.epoch);
   if(prior){if(prior.digit!==t.digit||prior.quote!==t.quote)throw Error('Conflicting public tick');return false;}
   db.prepare('INSERT INTO public_ticks VALUES(?,?,?,?,?)').run(t.market,t.epoch,at,t.digit,t.quote);return true;});
 }
 function history(market,limit=100){if(!MARKETS.includes(market)||!Number.isInteger(limit)||limit<1||limit>10000)throw Error('Invalid query');
  return db.prepare('SELECT market,epoch,arrival,digit,quote FROM public_ticks WHERE market=? ORDER BY epoch DESC LIMIT ?').all(market,limit).reverse().map(r=>({...r}));}
 function recordPending(x){
  if(!x||!id(x.id)||typeof x.account!=='string'||!/^DOT[0-9]{1,32}$/.test(x.account)||!money(x.cost)||x.cost<1)throw Error('Invalid DEMO record');
  return tx(()=>{const prior=db.prepare('SELECT account,cost FROM demo_journal WHERE id=?').get(x.id);
   if(prior){if(prior.account!==x.account||prior.cost!==x.cost)throw Error('Conflicting pending record');return false;}
   db.prepare("INSERT INTO demo_journal(id,account,state,cost,created_at) VALUES(?,?,'pending',?,?)").run(x.id,x.account,x.cost,now());return true;});
 }
 // Internal confirmation from trusted adapter only; no external effect or broker verification.
 function recordConfirmation(x){
  if(!x||!id(x.id)||typeof x.account!=='string'||!/^DOT[0-9]{1,32}$/.test(x.account)||!money(x.cost)||x.cost<1||
     typeof x.contractId!=='string'||! /^[1-9][0-9]{0,31}$/.test(x.contractId))throw Error('Invalid confirmation');
  return tx(()=>{const r=db.prepare('SELECT * FROM demo_journal WHERE id=?').get(x.id);
   if(!r||r.account!==x.account||r.cost!==x.cost)throw Error('Confirmation mismatch');
   if(r.contract_id!==null){if(r.contract_id!==x.contractId)throw Error('Conflicting confirmation');return false;}
   if(r.state!=='pending')throw Error('Invalid pending state');
   db.prepare("UPDATE demo_journal SET contract_id=? WHERE id=? AND state='pending'").run(x.contractId,x.id);return true;});
 }
 function pendingRecords(limit=100){
  if(!Number.isSafeInteger(limit)||limit<1||limit>1000)throw Error('Invalid pending query');
  return db.prepare("SELECT id,account,cost,created_at AS createdAt,contract_id AS contractId FROM demo_journal WHERE state='pending' ORDER BY created_at,id LIMIT ?").all(limit).map(r=>({...r}));
 }
 function recordSettlement(x){
  // Internal trusted input only; this method does not establish broker provenance.
  if(!x||!id(x.id)||typeof x.contractId!=='string'||!/^\d{1,32}$/.test(x.contractId)||!Number.isSafeInteger(x.profit)||Math.abs(x.profit)>100000000)throw Error('Invalid settlement');
  return tx(()=>{const r=db.prepare('SELECT * FROM demo_journal WHERE id=?').get(x.id);
   if(!r||x.profit< -r.cost)throw Error('Invalid pending record or profit');
   if(r.contract_id!==null&&r.contract_id!==x.contractId)throw Error('Conflicting confirmed contract');
   if(r.state==='settled'){if(r.contract_id!==x.contractId||r.profit!==x.profit)throw Error('Conflicting settlement');return false;}
   db.prepare("UPDATE demo_journal SET state='settled',contract_id=?,profit=?,settled_at=? WHERE id=? AND state='pending'").run(x.contractId,x.profit,now(),x.id);return true;});
 }
 function controls(){const r=db.prepare('SELECT paused,emergency,revision FROM controls WHERE id=1').get();return{paused:r.paused===1,emergency:r.emergency===1,revision:r.revision};}
 function pause(){return tx(()=>{db.prepare('UPDATE controls SET paused=1,revision=revision+1 WHERE id=1').run();return controls();});}
 function emergency(){return tx(()=>{db.prepare('UPDATE controls SET paused=1,emergency=1,revision=revision+1 WHERE id=1').run();return controls();});}
 function pruneTicks(days){if(!Number.isInteger(days)||days<1||days>90)throw Error('Invalid retention');
  return tx(()=>Number(db.prepare('DELETE FROM public_ticks WHERE epoch<?').run(Math.floor((now()-days*86400000)/1000)).changes));}
 function counts(){return {ticks:db.prepare('SELECT COUNT(*) AS n FROM public_ticks').get().n,pending:db.prepare("SELECT COUNT(*) AS n FROM demo_journal WHERE state='pending'").get().n,settled:db.prepare("SELECT COUNT(*) AS n FROM demo_journal WHERE state='settled'").get().n};}
 return Object.freeze({recordTick,history,recordPending,recordConfirmation,pendingRecords,recordSettlement,controls,pause,emergency,pruneTicks,counts,close:()=>db.close()});
}
