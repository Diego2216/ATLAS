// Rodada 026: receptor local idempotente de observações, nunca de comandos.
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {realpathSync,statSync} from 'node:fs';
import {isAbsolute,join} from 'node:path';
const codes=new Set(['COLLECTOR_STOPPED','COLLECTOR_FAULT','PUBLIC_FEED_READY','PUBLIC_FEED_WAITING','EMERGENCY_OBSERVED','PAUSE_OBSERVED']);
const uuid=x=>typeof x==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(x);
const stamp=x=>Number.isSafeInteger(x)&&x>0;
export function openInbox(dir,{clock=Date.now,capacity=10000}={}){
 if(typeof dir!=='string'||!isAbsolute(dir)||typeof clock!=='function'||!Number.isSafeInteger(capacity)||capacity<1||capacity>100000)throw Error('Configuração inválida do receptor');
 const root=realpathSync(dir),st=statSync(root);if(!st.isDirectory()||(st.mode&0o077)!==0)throw Error('Diretório privado obrigatório');
 const db=new DatabaseSync(join(root,'inbox.sqlite'));
 try{db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS inbox(id TEXT PRIMARY KEY,code TEXT NOT NULL,observed_at INTEGER NOT NULL,digest TEXT NOT NULL,received_at INTEGER NOT NULL);`);}catch(e){db.close();throw e;}
 function receive(x){
  if(!x||!uuid(x.id)||!uuid(x.token)||!codes.has(x.code)||!stamp(x.observedAt)||!Number.isSafeInteger(x.attempt)||x.attempt<1||x.attempt>10||!stamp(x.nextAt)||Object.keys(x).some(k=>!['id','code','observedAt','digest','attempt','token','nextAt'].includes(k)))throw Error('Registro inválido');
  const digest=createHash('sha256').update(JSON.stringify([x.id,x.code,x.observedAt])).digest('hex');if(x.digest!==digest)throw Error('Integridade não confirmada');
  const now=clock();if(!stamp(now)||x.observedAt>now)throw Error('Horário inválido');
  db.exec('BEGIN IMMEDIATE');
  try{
   const prior=db.prepare('SELECT digest,code,observed_at FROM inbox WHERE id=?').get(x.id);
   if(prior){if(prior.digest!==digest||prior.code!==x.code||prior.observed_at!==x.observedAt)throw Error('Conflito de registro');}
   else{if(db.prepare('SELECT COUNT(*) AS n FROM inbox').get().n>=capacity)throw Error('Receptor cheio');db.prepare('INSERT INTO inbox VALUES(?,?,?,?,?)').run(x.id,x.code,x.observedAt,digest,now);}
   db.exec('COMMIT');
   return {id:x.id,token:x.token,digest};
  }catch(e){try{db.exec('ROLLBACK');}catch{}throw e;}
 }
 function counts(){return {received:db.prepare('SELECT COUNT(*) AS n FROM inbox').get().n};}
 return Object.freeze({receive,counts,close:()=>db.close()});
}
// Ensaio local: nenhuma chamada HTTP, credencial, ordem ou autorização.
export function synchronizeLocalOnce(outbox,inbox){
 const item=outbox.claimNext();if(!item)return {estado:'Aguardando registros',confirmado:false};
 const receipt=inbox.receive(item);outbox.acknowledge(receipt);
 return {estado:'Registro confirmado',confirmado:true};
}
