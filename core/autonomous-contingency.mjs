// Round 023: verified, private, point-in-time SQLite copy. No promotion or execution.
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {realpathSync,lstatSync,statSync,mkdtempSync,chmodSync,openSync,readSync,closeSync,fsyncSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {join,isAbsolute,relative,sep} from 'node:path';
const NAME='autonomous.sqlite',SCHEMA='atlas.contingency.snapshot.v1';
function directory(p){if(typeof p!=='string'||!isAbsolute(p))throw Error('Absolute directory required');const r=realpathSync(p);if(!statSync(r).isDirectory())throw Error('Directory required');return r;}
function within(a,b){const r=relative(a,b);return r===''||(!isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+sep));}
function file(p){const s=lstatSync(p);if(!s.isFile()||s.isSymbolicLink())throw Error('Regular file required');return s;}
function rejectSidecars(p){for(const suffix of ['-wal','-shm','-journal'])if(lstatSync(p+suffix,{throwIfNoEntry:false}))throw Error('Unexpected SQLite sidecar');}
function digest(p){const fd=openSync(p,'r'),h=createHash('sha256'),buf=Buffer.alloc(65536);try{let n;while((n=readSync(fd,buf,0,buf.length,null))>0)h.update(buf.subarray(0,n));return h.digest('hex');}finally{closeSync(fd);}}
function sync(p){const fd=openSync(p,'r');try{fsyncSync(fd);}finally{closeSync(fd);}}
function inspect(p){
 const db=new DatabaseSync(p,{readOnly:true});
 try{
  const check=db.prepare('PRAGMA quick_check').all();if(check.length!==1||Object.values(check[0])[0]!=='ok')throw Error('SQLite integrity check failed');
  const c=db.prepare('SELECT paused,emergency,revision FROM controls WHERE id=1').get();
  if(!c||![0,1].includes(c.paused)||![0,1].includes(c.emergency)||!Number.isSafeInteger(c.revision)||c.revision<0||(c.emergency===1&&c.paused!==1))throw Error('Invalid controls');
  const n=db.prepare("SELECT COUNT(*) AS total,COUNT(CASE WHEN state='pending' THEN 1 END) AS pending,COUNT(CASE WHEN state='settled' THEN 1 END) AS settled FROM demo_journal").get();
  if(n.total!==n.pending+n.settled)throw Error('Invalid journal state');
  return {ticks:db.prepare('SELECT COUNT(*) AS n FROM public_ticks').get().n,pending:n.pending,settled:n.settled,paused:c.paused===1,emergency:c.emergency===1,revision:c.revision};
 }finally{db.close();}
}
export function verifyContingencySnapshot(dir){
 const root=directory(dir),mp=join(root,'manifest.json'),p=join(root,NAME);
 if(file(mp).size>16384)throw Error('Manifest too large');const m=JSON.parse(readFileSync(mp,'utf8'));
 if(m?.schema!==SCHEMA||m.file!==NAME||!Number.isSafeInteger(m.createdAt)||m.createdAt<=0||!Number.isSafeInteger(m.bytes)||m.bytes<=0||typeof m.sha256!=='string'||!/^[a-f0-9]{64}$/.test(m.sha256))throw Error('Invalid manifest');
 rejectSidecars(p);
 if(file(p).size!==m.bytes||digest(p)!==m.sha256)throw Error('Snapshot digest mismatch');
 const summary=inspect(p);rejectSidecars(p);for(const k of Object.keys(summary))if(summary[k]!==m.summary?.[k])throw Error('Snapshot summary mismatch');
 return {schema:SCHEMA,state:'VERIFIED_COPY',createdAt:m.createdAt,summary,execution:'disabled',canPromote:false,canResume:false};
}
export function createContingencySnapshot(primaryDir,secondaryDir,{clock=Date.now}={}){
 const a=directory(primaryDir),b=directory(secondaryDir);if(within(a,b)||within(b,a))throw Error('Distinct non-overlapping directories required');
 if((statSync(b).mode&0o077)!==0)throw Error('Secondary directory must be private');
 const src=join(a,NAME);file(src);const createdAt=clock();if(!Number.isSafeInteger(createdAt)||createdAt<=0)throw Error('Invalid clock');
 const output=mkdtempSync(join(b,'snapshot-'));const dest=join(output,NAME);
 try{
  const db=new DatabaseSync(src,{readOnly:true});try{db.exec('PRAGMA busy_timeout=5000');db.prepare('VACUUM INTO ?').run(dest);}finally{db.close();}
  chmodSync(dest,0o600);const summary=inspect(dest);sync(dest);
  const manifest={schema:SCHEMA,file:NAME,createdAt,bytes:file(dest).size,sha256:digest(dest),summary};
  const mp=join(output,'manifest.json');writeFileSync(mp,JSON.stringify(manifest),{mode:0o600,flag:'wx'});sync(mp);sync(output);sync(b);
  return {directory:output,...verifyContingencySnapshot(output)};
 }catch(e){rmSync(output,{recursive:true,force:true});throw e;}
}
