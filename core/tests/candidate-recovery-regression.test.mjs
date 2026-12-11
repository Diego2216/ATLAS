import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,rmSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import {openStore} from '../store.mjs';
import {backupPublicData,verifyPublicBackup,rehearsePublicRestore} from '../public-disaster-recovery.mjs';
function fixture(t){const root=mkdtempSync(join(tmpdir(),'atlas-recovery-regression-'));t.after(()=>rmSync(root,{recursive:true,force:true}));return root}
test('emergency stays latched across distinct local Node processes',t=>{
 const dir=fixture(t),control=new URL('../public-collector-control.mjs',import.meta.url).href,file=new URL('../public-collector-control-file.mjs',import.meta.url).href;
 function run(action){const code=`import {createCollectorStopControl} from ${JSON.stringify(control)};import {collectorControlFile} from ${JSON.stringify(file)};const c=createCollectorStopControl({...collectorControlFile(process.argv[1]),stop:()=>true});console.log(JSON.stringify(c.request(process.argv[2])));`;
 const p=spawnSync(process.execPath,['--input-type=module','-e',code,dir,action],{encoding:'utf8',env:{PATH:process.env.PATH??''},timeout:5000});assert.equal(p.status,0,p.stderr);return JSON.parse(p.stdout)}
 const first=run('emergency'),second=run('pause');assert.equal(first.state,'EMERGENCY');assert.equal(first.revision,1);assert.equal(second.state,'EMERGENCY');assert.equal(second.revision,2);assert.equal(second.persisted,true);assert.equal(second.canResume,false);assert.equal(second.canCollect,false);assert.equal(second.execution,'disabled');
});
test('modified backup fails verification and does not create restored copy',t=>{
 const root=fixture(t),dir=join(root,'data'),target=join(root,'backup'),restore=join(root,'restore');for(const p of [target,restore])mkdirSync(p,{mode:0o700});const s=openStore(dir);s.begin('fixture');s.end('fixture');s.close();
 const b=backupPublicData(dir,target),p=join(b.directory,'atlas.sqlite'),original=readFileSync(p),changed=Buffer.from(original);changed[changed.length-1]^=1;writeFileSync(p,changed);assert.throws(()=>verifyPublicBackup(b.directory),/Integridade divergente/);assert.throws(()=>rehearsePublicRestore(b.directory,restore),/Integridade divergente/);assert.deepEqual(readdirSync(restore),[]);
 const live=openStore(dir);try{assert.equal(live.status().length,7)}finally{live.close()}
});
test('backup rejects database outside the approved telemetry schema',t=>{
 const root=fixture(t),dir=join(root,'data'),target=join(root,'backup');mkdirSync(target,{mode:0o700});const s=openStore(dir);s.close();const db=new DatabaseSync(join(dir,'atlas.sqlite'));try{db.exec('CREATE TABLE extra_fixture(value TEXT)')}finally{db.close()}
 assert.throws(()=>backupPublicData(dir,target),/Esquema fora do escopo público/);assert.deepEqual(readdirSync(target),[]);
});
