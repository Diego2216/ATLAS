import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const docker=readFileSync(new URL('../Dockerfile',import.meta.url),'utf8');
const lines=docker.split('\n').map(s=>s.trim()).filter(s=>s&&!s.startsWith('#'));
const core='store.mjs readiness.mjs technical-service-state.mjs server.mjs login.mjs candidate-entry.mjs progress.html progress.js mobile.html mobile-client.js mobile-status.mjs mobile-history.mjs public-collector-control.mjs public-collector-control-file.mjs mobile-recovery.mjs mobile-manifest.webmanifest mobile-icon.svg mobile-sw.js'.split(' ').map(s=>'core/'+s);
const src=['src/deriv-config.js','src/public-feed.js'];
test('candidate Dockerfile copies only explicitly approved technical paths',()=>{
 const copy=lines.filter(s=>/^(COPY|ADD)\b/i.test(s));assert.equal(copy.length,2);
 for(const [line,expected,dest] of [[copy[0],core,'./core/'],[copy[1],src,'./src/']]){
  const words=line.split(/\s+/);assert.deepEqual(words.slice(0,2),['COPY','--chown=node:node']);assert.equal(words.at(-1),dest);assert.deepEqual(words.slice(2,-1).sort(),[...expected].sort());
 }
});
test('candidate runtime retains private data and non-root user',()=>{
 assert.deepEqual(lines.filter(s=>/^USER\b/i.test(s)),['USER node']);
 assert.deepEqual(lines.filter(s=>/^RUN\b/i.test(s)),['RUN mkdir -p /data && chown node:node /data && chmod 700 /data']);
 assert.deepEqual(lines.filter(s=>/^CMD\b/i.test(s)),['CMD ["node","--experimental-sqlite","core/server.mjs"]']);
 assert.equal(lines.filter(s=>/^ENTRYPOINT\b/i.test(s)).length,0);
});
