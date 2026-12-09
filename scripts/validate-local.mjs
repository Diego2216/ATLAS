// Offline regression report; no network, credentials or production changes.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const report=join(root,'validacao-atlas-final.txt');
const sha=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
function walk(dir){const out=[];for(const e of readdirSync(join(root,dir),{withFileTypes:true})){const p=dir+'/'+e.name;if(e.isSymbolicLink())throw Error('Link simbolico nao permitido: '+p);if(e.isDirectory())out.push(...walk(p));else if(e.isFile()&&(/\.(mjs|js|css|html|json)$/.test(e.name)||e.name==='Dockerfile'))out.push(p)}return out}
function inventory(){return ['package.json',...['core','src','tests','scripts'].flatMap(walk)].sort().map(p=>[p,sha(readFileSync(join(root,p)))])}
function tests(dir){return readdirSync(join(root,dir),{withFileTypes:true}).filter(e=>e.isFile()&&e.name.endsWith('.test.mjs')).map(e=>dir+'/'+e.name).sort()}
try{const before=inventory(),files=[...tests('tests'),...tests('core/tests')];if(!files.length)throw Error('Nenhum teste encontrado');const run=spawnSync(process.execPath,['--experimental-sqlite','--test',...files],{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024,timeout:120000,windowsHide:true});const changed=JSON.stringify(before)!==JSON.stringify(inventory());const result=run.status===0&&!run.error&&!changed;const output=['ATLAS — regressao local','Data UTC: '+new Date().toISOString(),'Node: '+process.version,'Arquivos de teste: '+files.length,'Codigo de saida: '+String(run.status),'Inventario alterado durante teste: '+changed,'Resultado: '+(result?'APROVADO':'REPROVADO'),'','--- TESTES ---',run.stdout||'',run.stderr||'',run.error?.message||'','--- INVENTARIO GIT BLOB SHA1 ---',...before.map(([p,h])=>h+'  '+p),''].join('\n');writeFileSync(report,output,'utf8');console.log('Resultado: '+(result?'APROVADO':'REPROVADO'));console.log('Relatorio: '+report);process.exitCode=result?0:1;}catch(e){console.error('Falha na validacao: '+e.message);process.exitCode=1}
