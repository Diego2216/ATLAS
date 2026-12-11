import { DatabaseSync } from 'node:sqlite';
import { mkdirSync,lstatSync,realpathSync,openSync,closeSync,constants } from 'node:fs';
import { join, isAbsolute, resolve } from 'node:path';
export const MARKETS=Object.freeze(['R_100','R_75','R_50','R_25','R_10','RDBEAR','RDBULL']);
export function validateTick(t,now=Date.now()){
 if(!MARKETS.includes(t?.symbol)||!Number.isInteger(t.d)||t.d<0||t.d>9||!Number.isSafeInteger(t.epoch)||t.epoch<=0||typeof t.quote!=='string'||!/^-?\d+\.\d{1,10}$|^-?\d+$/.test(t.quote)||Number(t.quote.slice(-1))!==t.d||Math.abs(t.epoch*1000-now)>600000)return null;
 return{symbol:t.symbol,d:t.d,epoch:t.epoch,quote:t.quote,arrival:now};
}
export function openStore(dir){
 if(!isAbsolute(dir))throw Error('ATLAS_DATA_DIR must be absolute');
 mkdirSync(dir,{recursive:true,mode:0o700});
 const canonical=realpathSync(dir),ds=lstatSync(dir);
 if(!ds.isDirectory()||ds.isSymbolicLink()||canonical!==resolve(dir)||(ds.mode&0o077)!==0)throw Error('ATLAS_DATA_DIR must be private and not a symlink');
 const filename=join(canonical,'atlas.sqlite');
 function checkFile(path){const f=lstatSync(path,{throwIfNoEntry:false});if(f&&(!f.isFile()||f.isSymbolicLink()||(f.mode&0o077)!==0||f.nlink!==1))throw Error('ATLAS SQLite files must be private regular files');return f}
 for(const suffix of ['-wal','-shm','-journal'])checkFile(filename+suffix);
 if(!checkFile(filename)){const fd=openSync(filename,constants.O_CREAT|constants.O_EXCL|constants.O_WRONLY|constants.O_NOFOLLOW,0o600);closeSync(fd)}
 const db=new DatabaseSync(filename);
 db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS ticks(market TEXT NOT NULL,epoch INTEGER NOT NULL,arrival INTEGER NOT NULL,digit INTEGER NOT NULL CHECK(digit BETWEEN 0 AND 9),quote TEXT NOT NULL,session TEXT NOT NULL,generation INTEGER NOT NULL,gap INTEGER NOT NULL CHECK(gap IN(0,1)),PRIMARY KEY(market,epoch));
 CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY,at INTEGER NOT NULL,session TEXT NOT NULL,kind TEXT NOT NULL,market TEXT,detail TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS events_time ON events(at);
 CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,started INTEGER NOT NULL,ended INTEGER);
 `);
 const ins=db.prepare('INSERT OR IGNORE INTO ticks VALUES(?,?,?,?,?,?,?,?)'),latest=db.prepare('SELECT epoch,arrival,session,generation FROM ticks WHERE market=? ORDER BY epoch DESC LIMIT 1'),event=db.prepare('INSERT INTO events(at,session,kind,market,detail) VALUES(?,?,?,?,?)'),recent=db.prepare('SELECT epoch,arrival,digit,quote,session,generation,gap FROM ticks WHERE market=? ORDER BY epoch DESC LIMIT ?'),summary=db.prepare('SELECT COUNT(*) n,MIN(epoch) first,MAX(epoch) last,SUM(gap) gaps FROM ticks WHERE market=?');
 const last=new Map(MARKETS.map(m=>[m,latest.get(m)??null]));
 function record(t,session,generation){
  const x=validateTick(t);if(!x)return{accepted:false,reason:'invalid'};
  if(typeof session!=='string'||!Number.isSafeInteger(generation)||generation<0)throw Error('Invalid collector context');
  const prev=last.get(x.symbol);if(prev&&x.epoch<=prev.epoch)return{accepted:false,reason:'duplicate_or_old'};
  const gap=!!prev&&(x.epoch-prev.epoch>3||x.arrival-prev.arrival>15000||prev.session!==session||prev.generation!==generation);
  db.exec('BEGIN IMMEDIATE');
  try{const result=ins.run(x.symbol,x.epoch,x.arrival,x.d,x.quote,session,generation,gap?1:0);
   if(result.changes!==1){db.exec('ROLLBACK');return{accepted:false,reason:'duplicate'};}
   if(gap)event.run(x.arrival,session,'discontinuity',x.symbol,prev.session!==session||prev.generation!==generation?'generation_changed':'source_or_arrival_gap');
   db.exec('COMMIT');last.set(x.symbol,{epoch:x.epoch,arrival:x.arrival,session,generation});return{accepted:true,gap};
  }catch(e){try{db.exec('ROLLBACK')}catch{}throw e}
 }
 function log(session,kind,market,detail){if(!/^[a-z_]{1,40}$/.test(kind)||market!==null&&!MARKETS.includes(market)||typeof detail!=='string'||detail.length>160)throw Error('Invalid event');event.run(Date.now(),session,kind,market,detail)}
 function history(m,n){if(!MARKETS.includes(m)||!Number.isInteger(n)||n<1||n>10000)throw Error('Invalid history request');return recent.all(m,n).reverse()}
 function status(now=Date.now()){return MARKETS.map(m=>{const x=summary.get(m),p=last.get(m),age=p?Math.max(0,now-p.arrival):null;return{market:m,count:x.n,first:x.first,last:x.last,gaps:x.gaps??0,age,quality:age===null?'empty':age<=5000?'fresh':age<=15000?'delayed':'stale'}})}
 function prune(days){if(!Number.isInteger(days)||days<1||days>90)throw Error('Invalid retention');const cutoff=Date.now()-days*86400000;db.exec('BEGIN IMMEDIATE');try{db.prepare('DELETE FROM ticks WHERE epoch<?').run(Math.floor(cutoff/1000));db.prepare('DELETE FROM events WHERE at<?').run(cutoff);db.prepare('DELETE FROM sessions WHERE ended IS NOT NULL AND ended<?').run(cutoff);db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}for(const m of MARKETS)last.set(m,latest.get(m)??null)}
 function begin(session){db.prepare('INSERT INTO sessions(id,started) VALUES(?,?)').run(session,Date.now())}
 function end(session){db.prepare('UPDATE sessions SET ended=? WHERE id=?').run(Date.now(),session)}
 function events(n){return db.prepare('SELECT at,kind,market,detail FROM events ORDER BY id DESC LIMIT ?').all(n)}
 return Object.freeze({record,log,history,status,prune,begin,end,events,close:()=>db.close()});
}
