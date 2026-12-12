import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,rmSync,symlinkSync,linkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openStore} from '../store.mjs';
import {backupPublicData,verifyPublicBackup,rehearsePublicRestore} from '../public-disaster-recovery.mjs';
function fixture(t){
 const root=mkdtempSync(join(tmpdir(),'atlas-recovery-path-'));t.after(()=>rmSync(root,{recursive:true,force:true}));
 const data=join(root,'data'),backups=join(root,'backups'),restore=join(root,'restore');
 for(const dir of [backups,restore])mkdirSync(dir,{mode:0o700});
 const s=openStore(data);try{s.begin('fixture');s.log('fixture','feed_state',null,'local fixture');s.end('fixture')}finally{s.close()}
 return {root,data,backups,restore};
}
test('backup source database with an additional hard link is refused',t=>{
 const f=fixture(t);linkSync(join(f.data,'atlas.sqlite'),join(f.root,'alias.sqlite'));
 assert.throws(()=>backupPublicData(f.data,f.backups),/Arquivo privado regular/);
});
test('backup manifest with an additional hard link cannot be verified or restored',t=>{
 const f=fixture(t),b=backupPublicData(f.data,f.backups);linkSync(join(b.directory,'manifest.json'),join(f.root,'alias.json'));
 assert.throws(()=>verifyPublicBackup(b.directory),/Arquivo privado regular/);
 assert.throws(()=>rehearsePublicRestore(b.directory,f.restore),/Arquivo privado regular/);
});
test('backup database with an additional hard link cannot be verified or restored',t=>{
 const f=fixture(t),b=backupPublicData(f.data,f.backups);linkSync(join(b.directory,'atlas.sqlite'),join(f.root,'alias.sqlite'));
 assert.throws(()=>verifyPublicBackup(b.directory),/Arquivo privado regular/);
 assert.throws(()=>rehearsePublicRestore(b.directory,f.restore),/Arquivo privado regular/);
});
test('directory reached through a symlinked ancestor is refused',t=>{
 const f=fixture(t),alias=join(f.root,'alias');symlinkSync(f.root,alias);
 assert.throws(()=>backupPublicData(join(alias,'data'),f.backups),/Diretório/);
 assert.throws(()=>backupPublicData(f.data,join(alias,'backups')),/Diretório/);
});
test('normal snapshot and independent restore remain valid after later source writes',t=>{
 const f=fixture(t),b=backupPublicData(f.data,f.backups),s=openStore(f.data);
 try{s.begin('later');s.log('later','feed_state',null,'later fixture');s.end('later')}finally{s.close()}
 const r=rehearsePublicRestore(b.directory,f.restore);assert.deepEqual(r.counts,{events:1,sessions:1,ticks:0});assert.equal(r.productionChanged,false);assert.equal(r.canResume,false);
 const second=backupPublicData(f.data,f.backups);assert.deepEqual(second.counts,{events:2,sessions:2,ticks:0});
});
