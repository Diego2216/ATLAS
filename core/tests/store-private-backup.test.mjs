import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,rmSync,statSync,chmodSync,writeFileSync,symlinkSync,linkSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openStore} from '../store.mjs';
import {backupPublicData,rehearsePublicRestore} from '../public-disaster-recovery.mjs';
function fixture(t){const root=mkdtempSync(join(tmpdir(),'atlas-private-store-'));t.after(()=>rmSync(root,{recursive:true,force:true}));return root}
test('new database and SQLite sidecars are private',t=>{const root=fixture(t),dir=join(root,'data'),s=openStore(dir);try{s.begin('fixture');assert.equal(statSync(dir).mode&0o077,0);for(const name of ['atlas.sqlite','atlas.sqlite-wal','atlas.sqlite-shm'])assert.equal(statSync(join(dir,name)).mode&0o077,0)}finally{s.close()}});
test('private database can reopen',t=>{const dir=join(fixture(t),'data'),s=openStore(dir);s.begin('fixture');s.end('fixture');s.close();const r=openStore(dir);try{assert.equal(r.status().length,7)}finally{r.close()}});
test('public directory is refused without changing permissions',t=>{const dir=fixture(t);chmodSync(dir,0o755);assert.throws(()=>openStore(dir),/private/);assert.equal(statSync(dir).mode&0o777,0o755)});
test('permissive existing database is refused without modifying it',t=>{const dir=fixture(t),p=join(dir,'atlas.sqlite');writeFileSync(p,'fixture',{mode:0o644});assert.throws(()=>openStore(dir),/private/);assert.equal(readFileSync(p,'utf8'),'fixture');assert.equal(statSync(p).mode&0o777,0o644)});
test('database symlink is refused',t=>{const dir=fixture(t),p=join(dir,'target');writeFileSync(p,'fixture',{mode:0o600});symlinkSync(p,join(dir,'atlas.sqlite'));assert.throws(()=>openStore(dir),/private/);assert.equal(readFileSync(p,'utf8'),'fixture')});
test('symlinked data directory is refused',t=>{const root=fixture(t),dir=join(root,'data'),alias=join(root,'alias');mkdirSync(dir,{mode:0o700});symlinkSync(dir,alias);assert.throws(()=>openStore(alias),/private/)});
test('database hard link is refused',t=>{const dir=fixture(t),p=join(dir,'target');writeFileSync(p,'fixture',{mode:0o600});linkSync(p,join(dir,'atlas.sqlite'));assert.throws(()=>openStore(dir),/private/)});
test('unsafe WAL sidecar is refused',t=>{const dir=fixture(t),p=join(dir,'target');writeFileSync(p,'fixture',{mode:0o600});symlinkSync(p,join(dir,'atlas.sqlite-wal'));assert.throws(()=>openStore(dir),/private/);assert.equal(readFileSync(p,'utf8'),'fixture')});
test('real Core schema backs up and restores in isolation',t=>{const root=fixture(t),dir=join(root,'data'),backup=join(root,'backup'),restore=join(root,'restore');mkdirSync(backup,{mode:0o700});mkdirSync(restore,{mode:0o700});const s=openStore(dir);try{s.begin('fixture');s.log('fixture','feed_state',null,'local test');s.end('fixture');const b=backupPublicData(dir,backup),r=rehearsePublicRestore(b.directory,restore);assert.equal(r.counts.sessions,1);assert.equal(r.counts.events,1);assert.equal(r.counts.ticks,0);assert.equal(r.canResume,false);assert.equal(r.productionChanged,false);assert.equal(s.events(10).length,1)}finally{s.close()}});
