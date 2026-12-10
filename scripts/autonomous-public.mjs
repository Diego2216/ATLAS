// Inicialização explícita do coletor público em um servidor independente.
import {isAbsolute} from 'node:path';
import {statSync,realpathSync} from 'node:fs';
import {openAutonomousRuntime} from '../core/autonomous-runtime.mjs';
import {openRehearsalLock} from '../core/autonomous-guardian.mjs';
import {createPublicWorker} from '../core/autonomous-public-worker.mjs';
if(process.argv.length!==3||process.argv[2]!=='--coletar'){
 console.error('Uso: ATLAS_DATA_DIR=/diretorio/privado node --experimental-sqlite scripts/autonomous-public.mjs --coletar');process.exitCode=2;
}else{
 let lock,worker,closed=false;
 const finish=()=>{if(closed)return;closed=true;const ok=worker?.stop()??true;try{lock?.close();}catch{process.exitCode=1;}if(!ok||worker?.snapshot().falha)process.exitCode=1;};
 try{
  const raw=process.env.ATLAS_DATA_DIR;if(!raw||!isAbsolute(raw))throw Error('Diretório absoluto obrigatório');
  const dir=realpathSync(raw),s=statSync(dir);if(!s.isDirectory()||(s.mode&0o077)!==0)throw Error('Diretório privado obrigatório');
  lock=openRehearsalLock(dir);worker=createPublicWorker({lock,openRuntime:()=>openAutonomousRuntime(dir),emit:x=>console.log(JSON.stringify(x))});
  process.once('SIGTERM',finish);process.once('SIGINT',finish);process.once('beforeExit',finish);
  if(!worker.start()){console.error(JSON.stringify(worker.snapshot()));finish();}
 }catch{console.error('Não foi possível iniciar a coleta pública. Verifique o diretório e o bloqueio local.');process.exitCode=1;finish();}
}
