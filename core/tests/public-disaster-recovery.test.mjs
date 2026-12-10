import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,mkdirSync,chmodSync,rmSync,appendFileSync,readFileSync,writeFileSync,symlinkSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {backupPublicData,verifyPublicBackup,rehearsePublicRestore} from '../public-disaster-recovery.mjs';
function fixture(t){const root=mkdtempSync(join(tmpdir(),'atlas-public-test-'));t.after(()=>rmSync(root,{recursive:true,force:true}));for(const d of ['source','backup','restore'])mkdirSync(join(root,d),{mode:0o700});const source=join(root,'source'),backup=join(root,'backup'),restore=join(root,'restore'),file=join(source,'atlas.sqlite');const db=new DatabaseSync(file);db.exec('CREATE TABLE events(id,at,session,kind,market,detail); CREATE TABLE sessions(id,started,ended); CREATE TABLE ticks(market,epoch,arrival,digit,quote,session,generation,gap); INSERT INTO ticks VALUES (\'TEST\',1,1,1,\'1\',\'fixture\',0,0);');db.close();chmodSync(file,0o600);return{source,backup,restore,file}}
test('backup e restauração isolada, sem alteração da origem',t=>{const f=fixture(t),before=readFileSync(f.file),b=backupPublicData(f.source,f.backup),r=rehearsePublicRestore(b.directory,f.restore);assert.equal(r.counts.ticks,1);assert.equal(r.productionChanged,false);assert.equal(r.canResume,false);assert.deepEqual(readFileSync(f.file),before)});
test('corrupção bloqueia restauração e não cria candidato',t=>{const f=fixture(t),b=backupPublicData(f.source,f.backup);appendFileSync(join(b.directory,'atlas.sqlite'),'x');assert.throws(()=>rehearsePublicRestore(b.directory,f.restore));assert.deepEqual(readdirSync(f.restore),[])});
test('manifesto adulterado bloqueia validação',t=>{const f=fixture(t),b=backupPublicData(f.source,f.backup),p=join(b.directory,'manifest.json'),m=JSON.parse(readFileSync(p));m.counts.ticks=0;writeFileSync(p,JSON.stringify(m));assert.throws(()=>verifyPublicBackup(b.directory))});
test('origem e destino sobrepostos são recusados',t=>{const f=fixture(t);assert.throws(()=>backupPublicData(f.source,f.source));mkdirSync(join(f.source,'sub'),{mode:0o700});assert.throws(()=>backupPublicData(f.source,join(f.source,'sub')))});
test('banco com tabela fora do escopo é recusado e limpo',t=>{const f=fixture(t),db=new DatabaseSync(f.file);db.exec('CREATE TABLE secrets(value)');db.close();assert.throws(()=>backupPublicData(f.source,f.backup));assert.deepEqual(readdirSync(f.backup),[])});
test('destino público é recusado',t=>{const f=fixture(t);chmodSync(f.backup,0o755);assert.throws(()=>backupPublicData(f.source,f.backup))});
test('link simbólico é recusado',t=>{const f=fixture(t);rmSync(f.file);symlinkSync(join(f.backup,'other'),f.file);assert.throws(()=>backupPublicData(f.source,f.backup))});
test('relógio inválido é recusado',t=>{const f=fixture(t);assert.throws(()=>backupPublicData(f.source,f.backup,{clock:()=>NaN}));assert.deepEqual(readdirSync(f.backup),[])});
