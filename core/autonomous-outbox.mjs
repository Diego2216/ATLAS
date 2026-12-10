// Rodada 025: fila durável de eventos operacionais sanitizados, sem comandos financeiros.
import {DatabaseSync} from 'node:sqlite';
import {createHash,randomUUID} from 'node:crypto';
import {realpathSync,statSync} from 'node:fs';
import {isAbsolute,join} from 'node:path';
const codes=new Set(['COLLECTOR_STOPPED','COLLECTOR_FAULT','PUBLIC_FEED_READY','PUBLIC_FEED_WAITING','EMERGENCY_OBSERVED','PAUSE_OBSERVED']);
const uuid=x=>typeof x==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(x);
const stamp=x=>Number.isSafeInteger(x)&&x>0;
export function openOutbox(dir,{clock=Date.now,capacity=10000,maxAttempts=5,baseDelayMs=60000}={}){
 if(typeof dir!=='string'||!isAbsolute(dir)||typeof clock!=='function'||!Number.isInteger(capacity)||capacity<1||capacity>100000||!Number.isInteger(maxAttempts)||maxAttempts<1||maxAttempts>10||!Number.isSafeInteger(baseDelayMs)||baseDelayMs<1000||baseDelayMs>900000)throw Error('Configuração inválida da fila');
 const root=realpathSync(dir),st=statSync(root);if(!st.isDirectory()||(st.mode&0o077)!==0)throw Error('Diretório privado obrigatório');
 const db=new DatabaseSync(join(root,'outbox.sqlite'));
 try{db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS outbox(id TEXT PRIMARY KEY,code TEXT NOT NULL,observed_at INTEGER NOT NULL,digest TEXT NOT NULL,attempts INTEGER NOT NULL DEFAULT 0,next_at INTEGER NOT NULL,token TEXT,ack_at INTEGER,attempt_limit INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS outbox_clock(id INTEGER PRIMARY KEY CHECK(id=1),last_at INTEGER NOT NULL);
 INSERT OR IGNORE INTO outbox_clock VALUES(1,0);`);}catch(e){db.close();throw e;}
 function tx(fn){db.exec('BEGIN IMMEDIATE');try{const v=fn();db.exec('COMMIT');return v;}catch(e){try{db.exec('ROLLBACK');}catch{}throw e;}}
 function time(){const t=clock(),p=db.prepare('SELECT last_at FROM outbox_clock WHERE id=1').get().last_at;if(!stamp(t)||t<p||t>Number.MAX_SAFE_INTEGER-3600000)throw Error('Relógio inválido');db.prepare('UPDATE outbox_clock SET last_at=? WHERE id=1').run(t);return t;}
 function enqueue(event){
  if(!event||!uuid(event.id)||!codes.has(event.code)||!stamp(event.observedAt)||Object.keys(event).some(k=>!['id','code','observedAt'].includes(k)))throw Error('Evento operacional inválido');
  const digest=createHash('sha256').update(JSON.stringify([event.id,event.code,event.observedAt])).digest('hex');
  return tx(()=>{const now=time();if(event.observedAt>now)throw Error('Observação futura');const p=db.prepare('SELECT digest FROM outbox WHERE id=?').get(event.id);if(p){if(p.digest!==digest)throw Error('Conflito de identificador');return false;}
   if(db.prepare('SELECT COUNT(*) AS n FROM outbox').get().n>=capacity)throw Error('Fila cheia');
   db.prepare('INSERT INTO outbox(id,code,observed_at,digest,next_at,attempt_limit) VALUES(?,?,?,?,?,?)').run(event.id,event.code,event.observedAt,digest,now,maxAttempts);return true;});
 }
 function claimNext(){return tx(()=>{const now=time();const r=db.prepare('SELECT * FROM outbox WHERE ack_at IS NULL AND attempts<attempt_limit AND next_at<=? ORDER BY next_at,observed_at,id LIMIT 1').get(now);if(!r)return null;
  const token=randomUUID(),attempt=r.attempts+1,nextAt=now+Math.min(3600000,baseDelayMs*2**Math.min(attempt-1,10));
  db.prepare('UPDATE outbox SET attempts=?,next_at=?,token=? WHERE id=?').run(attempt,nextAt,token,r.id);
  return {id:r.id,code:r.code,observedAt:r.observed_at,digest:r.digest,attempt,token,nextAt};});}
 // Internal receipt from a future trusted transport only; matching receipt is not proof of remote delivery by itself.
 function acknowledge(receipt){if(!uuid(receipt?.id)||!uuid(receipt?.token)||typeof receipt.digest!=='string'||! /^[a-f0-9]{64}$/.test(receipt.digest))throw Error('Confirmação inválida');
  return tx(()=>{const now=time();const r=db.prepare('SELECT * FROM outbox WHERE id=?').get(receipt.id);if(!r||r.token!==receipt.token||r.digest!==receipt.digest)throw Error('Confirmação incompatível');if(r.ack_at!==null)return false;db.prepare('UPDATE outbox SET ack_at=? WHERE id=?').run(now,r.id);return true;});}
 function counts(){const r=db.prepare('SELECT COUNT(*) AS total,COUNT(CASE WHEN ack_at IS NOT NULL THEN 1 END) AS confirmed,COUNT(CASE WHEN ack_at IS NULL AND attempts>=attempt_limit THEN 1 END) AS review FROM outbox').get();return {total:r.total,confirmed:r.confirmed,review:r.review,pending:r.total-r.confirmed-r.review};}
 return Object.freeze({enqueue,claimNext,acknowledge,counts,close:()=>db.close()});
}
