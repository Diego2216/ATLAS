import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const docker=readFileSync(new URL('../Dockerfile',import.meta.url));
const manifest=JSON.parse(readFileSync(new URL('../candidate-manifest.json',import.meta.url),'utf8'));
// Deliberately narrow contract for this candidate, not a general Dockerfile parser.
function verifyRecipe(text,files){
 const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 assert.equal(lines.length,10);
 assert.deepEqual(lines.map(x=>x.split(' ')[0]),['FROM','WORKDIR','COPY','COPY','RUN','USER','ENV','EXPOSE','VOLUME','CMD']);
 assert.equal(lines[0],'FROM node:22-bookworm-slim');assert.equal(lines[1],'WORKDIR /app');
 const copied=[];
 for(const [index,dir] of [[2,'core'],[3,'src']]){
  const tokens=lines[index].split(/ +/);assert.deepEqual(tokens.slice(0,2),['COPY','--chown=node:node']);assert.equal(tokens.at(-1),'./'+dir+'/');
  for(const path of tokens.slice(2,-1)){assert.match(path,new RegExp('^'+dir+'/[a-zA-Z0-9_.-]+$'));assert.ok(!path.endsWith('/.')&&!path.endsWith('/..'));copied.push(path)}
 }
 assert.equal(new Set(copied).size,copied.length);
 assert.deepEqual(copied.sort(),Object.keys(files).filter(x=>x!=='core/Dockerfile').sort());
 assert.equal(lines[4],'RUN mkdir -p /data && chown node:node /data && chmod 700 /data');
 assert.equal(lines[5],'USER node');assert.equal(lines[6],'ENV HOST=0.0.0.0 PORT=8080 ATLAS_DATA_DIR=/data ATLAS_RETENTION_DAYS=7');
 assert.equal(lines[7],'EXPOSE 8080');assert.equal(lines[8],'VOLUME ["/data"]');assert.equal(lines[9],'CMD ["node","--experimental-sqlite","core/server.mjs"]');
}
const source=docker.toString('utf8');
test('Dockerfile bytes match the recorded manifest',()=>{
 const sha=createHash('sha1').update('blob '+docker.length+'\0').update(docker).digest('hex');assert.equal(sha,manifest.files['core/Dockerfile']);
});
test('exact candidate COPY inventory and runtime declarations',()=>verifyRecipe(source,manifest.files));
test('reject wildcard copy, extra source and missing source',()=>{
 for(const changed of [source.replace('core/store.mjs','core/*'),source.replace('core/store.mjs','core/store.mjs core/extra.mjs'),source.replace('core/store.mjs ', '')])assert.throws(()=>verifyRecipe(changed,manifest.files));
});
test('reject duplicate or redirected source',()=>{
 for(const changed of [source.replace('core/store.mjs','core/store.mjs core/store.mjs'),source.replace('./core/','./other/'),source.replace('core/store.mjs','core/../store.mjs')])assert.throws(()=>verifyRecipe(changed,manifest.files));
});
test('reject root execution and weakened data directory mode',()=>{
 for(const changed of [source.replace('USER node','USER root'),source.replace('chmod 700','chmod 777')])assert.throws(()=>verifyRecipe(changed,manifest.files));
});
test('reject extra instructions and changed startup or environment',()=>{
 for(const changed of [source+'\nENTRYPOINT ["sh"]',source.replace('core/server.mjs"]','core/other.mjs"]'),source.replace('ATLAS_RETENTION_DAYS=7','ATLAS_RETENTION_DAYS=30')])assert.throws(()=>verifyRecipe(changed,manifest.files));
});
