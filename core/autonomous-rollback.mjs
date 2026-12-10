// Rodada 028: avaliação somente leitura de reversão de versão, sem restaurar ou iniciar serviços.
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {realpathSync,lstatSync,statSync} from 'node:fs';
import {join,isAbsolute} from 'node:path';
import {verifyContingencySnapshot} from './autonomous-contingency.mjs';
const stamp=x=>Number.isSafeInteger(x)&&x>0;
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const revision=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const tables=['controls','demo_journal','public_ticks'];
// Internal private fingerprint, never a public dashboard payload.
export function inspectStorageFingerprint(dir){
 if(typeof dir!=='string'||!isAbsolute(dir))throw Error('Diretório inválido');
 const root=realpathSync(dir);if(!statSync(root).isDirectory())throw Error('Diretório inválido');
 const path=join(root,'autonomous.sqlite'),file=lstatSync(path);if(!file.isFile()||file.isSymbolicLink())throw Error('Arquivo inválido');
 const db=new DatabaseSync(path,{readOnly:true});
 try{
  db.exec('PRAGMA busy_timeout=5000; PRAGMA query_only=ON; BEGIN');
  const check=db.prepare('PRAGMA quick_check').all();if(check.length!==1||Object.values(check[0])[0]!=='ok')throw Error('Banco inválido');
  const schema=db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name").all();
  if(JSON.stringify(schema.filter(x=>x.type==='table').map(x=>x.name).sort())!==JSON.stringify(tables))throw Error('Tabelas incompatíveis');
  const schemaDigest=createHash('sha256').update(JSON.stringify(schema)).digest('hex');
  const h=createHash('sha256');
  for(const table of tables){h.update(JSON.stringify(table)+'\n');const order=table==='public_ticks'?'market,epoch':'id';for(const row of db.prepare('SELECT * FROM '+table+' ORDER BY '+order).iterate())h.update(JSON.stringify(row)+'\n');}
  const controls=db.prepare('SELECT paused,emergency,revision FROM controls WHERE id=1').get();
  if(!controls||![0,1].includes(controls.paused)||![0,1].includes(controls.emergency)||!Number.isSafeInteger(controls.revision)||controls.revision<0)throw Error('Controles inválidos');
  const pending=db.prepare("SELECT COUNT(*) AS n FROM demo_journal WHERE state='pending'").get().n;
  db.exec('COMMIT');return {schemaDigest,dataDigest:h.digest('hex'),paused:controls.paused===1,emergency:controls.emergency===1,revision:controls.revision,pending};
 }finally{db.close();}
}
export function inspectRollbackCandidate({primaryDir,backupDir,currentRevision,candidate,processObservation,clock=Date.now,maxAgeMs=300000}={}){
 const motivos=[];let now=null,source=null,backup=null,manifest=null;
 try{now=clock();}catch{}
 const timeOk=stamp(now)&&Number.isSafeInteger(maxAgeMs)&&maxAgeMs>=1000&&maxAgeMs<=3600000;
 if(!timeOk)motivos.push('Relógio ou limite de idade inválido');
 const p=processObservation?.snapshot;
 if(!timeOk||!stamp(processObservation?.observedAt)||processObservation.observedAt>now||now-processObservation.observedAt>5000||p?.schema!=='atlas.resilient.process-recovery.v1'||p.scope!=='PUBLIC_ONLY'||p.execution!=='disabled'||p.canExecute!==false||p.state!=='STOPPED'||p.childPresent!==false||p.retryPending!==false)motivos.push('Encerramento do processo gerenciado não confirmado');
 try{if(realpathSync(primaryDir)===realpathSync(backupDir))throw Error('Mesmo diretório');source=inspectStorageFingerprint(primaryDir);manifest=verifyContingencySnapshot(backupDir);backup=inspectStorageFingerprint(backupDir);}catch{motivos.push('Armazenamento ou cópia de segurança não confirmados');}
 if(!timeOk||!stamp(manifest?.createdAt)||manifest.createdAt>now||now-manifest.createdAt>maxAgeMs)motivos.push('Cópia ausente ou desatualizada');
 if(!source||!backup||source.schemaDigest!==backup.schemaDigest||source.dataDigest!==backup.dataDigest)motivos.push('Conteúdo ou estrutura dos bancos divergentes');
 if(!revision(currentRevision)||!revision(candidate?.revision)||candidate.revision===currentRevision||candidate.scope!=='PUBLIC_ONLY'||!sha(candidate.schemaDigest)||candidate.schemaDigest!==source?.schemaDigest)motivos.push('Compatibilidade declarada da versão não confirmada');
 if(source?.paused!==true||backup?.paused!==true||source?.emergency!==false||backup?.emergency!==false||source?.pending!==0||backup?.pending!==0)motivos.push('Pausa, emergência ou pendências exigem revisão');
 return {schema:'atlas.resilient.rollback-review.v1',estado:motivos.length?'Bloqueado para revisão':'Candidato à revisão manual',motivos,verificadoEm:stamp(now)?now:null,compatibilidadeDaVersao:'Ainda não homologada',exclusividadeDistribuida:'Não comprovada',execucaoFinanceira:'Desabilitada',canRollback:false,canResume:false,automaticRollback:false};
}
