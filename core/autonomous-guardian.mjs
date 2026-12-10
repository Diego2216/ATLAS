// Round 014: offline guardian and durable single-host rehearsal lock. No execution permission.
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {join,isAbsolute} from 'node:path';
export function assessSafety({controls,session,collector,counts,now}={}){
 const reasons=[];
 if(!Number.isSafeInteger(now)||now<=0)reasons.push('invalid_clock');
 if(controls?.emergency!==false)reasons.push('emergency_or_unknown');
 if(controls?.paused!==false)reasons.push('paused_or_unknown');
 if(!Number.isSafeInteger(controls?.revision)||controls.revision<0)reasons.push('invalid_controls');
 if(session?.schema!=='atlas.autonomous.session.v1'||session.execution!=='disabled'||session.state!=='CONSENT_VALID'||session.consentValid!==true||
   !Number.isSafeInteger(session.consentExpiresAt)||session.consentExpiresAt<=now||
   !Number.isSafeInteger(session.sessionExpiresAt)||session.sessionExpiresAt<session.consentExpiresAt)reasons.push('consent_invalid');
 if(collector?.schema!=='atlas.autonomous.collector.v1'||collector.execution!=='disabled'||collector.state!=='COLLECTING'||collector.running!==true||collector.feedReady!==true||
   !Number.isSafeInteger(collector.checkedAt)||collector.checkedAt<=0||collector.checkedAt>now||now-collector.checkedAt>5000)reasons.push('feed_invalid');
 if(counts?.pending!==0)reasons.push('pending_or_unknown');
 return {schema:'atlas.autonomous.guardian.v1',state:reasons.length?'BLOCKED':'REVIEW_READY',reasons,execution:'disabled',canExecute:false};
}
export function openRehearsalLock(dir){
 if(typeof dir!=='string'||!isAbsolute(dir))throw Error('Absolute private directory required');
 mkdirSync(dir,{recursive:true,mode:0o700});
 const db=new DatabaseSync(join(dir,'guardian.sqlite'));
 try{db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS rehearsal_lock(id INTEGER PRIMARY KEY CHECK(id=1), owner TEXT NOT NULL)');}catch(e){db.close();throw e;}
 const owner=randomUUID();
 let closed=false;
 const check=()=>{if(closed)throw Error('Lock closed');};
 function acquire(){check();return db.prepare('INSERT OR IGNORE INTO rehearsal_lock VALUES(1,?)').run(owner).changes===1;}
 function owns(){check();return db.prepare('SELECT owner FROM rehearsal_lock WHERE id=1').get()?.owner===owner;}
 function release(){check();return db.prepare('DELETE FROM rehearsal_lock WHERE id=1 AND owner=?').run(owner).changes===1;}
 function snapshot(){check();const row=db.prepare('SELECT owner FROM rehearsal_lock WHERE id=1').get();return{held:!!row,owned:row?.owner===owner,scope:'local_rehearsal_only',execution:'disabled'};}
 // Closing deliberately preserves an unreleased lock. No timeout or takeover.
 function close(){if(!closed){db.close();closed=true;}}
 return Object.freeze({acquire,owns,release,snapshot,close});
}
