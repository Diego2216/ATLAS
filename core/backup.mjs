import { DatabaseSync } from 'node:sqlite';
import { existsSync,mkdirSync,readFileSync,writeFileSync,statSync,chmodSync } from 'node:fs';
import { join,isAbsolute } from 'node:path';
import { createHash,randomUUID } from 'node:crypto';
const dir=process.env.ATLAS_DATA_DIR,target=process.env.ATLAS_BACKUP_DIR;
if(!dir||!target||!isAbsolute(dir)||!isAbsolute(target)||dir===target||target.startsWith(dir+'/'))throw Error('Configure distinct absolute private data and backup directories');
if(!existsSync(join(dir,'atlas.sqlite')))throw Error('Collector database not found');
const output=join(target,'atlas-'+new Date().toISOString().replace(/[:.]/g,'-')+'-'+randomUUID().slice(0,8));
mkdirSync(output,{recursive:true,mode:0o700});
const manifest={schema:'atlas.core.backup.v1',createdAt:new Date().toISOString(),files:[]};
for(const name of ['atlas.sqlite','atlas-admin.sqlite']){
 const source=join(dir,name);if(!existsSync(source))continue;
 const destination=join(output,name),db=new DatabaseSync(source);
 try{db.exec('PRAGMA busy_timeout=5000');db.prepare('VACUUM INTO ?').run(destination)}finally{db.close()}
 chmodSync(destination,0o600);
 const check=new DatabaseSync(destination,{readOnly:true});
 try{const rows=check.prepare('PRAGMA quick_check').all();if(rows.length!==1||Object.values(rows[0])[0]!=='ok')throw Error('Backup integrity check failed')}finally{check.close()}
 manifest.files.push({name,bytes:statSync(destination).size,sha256:createHash('sha256').update(readFileSync(destination)).digest('hex')});
}
writeFileSync(join(output,'manifest.json'),JSON.stringify(manifest,null,2),{mode:0o600,flag:'wx'});
console.log('ATLAS backup completed: '+output);
