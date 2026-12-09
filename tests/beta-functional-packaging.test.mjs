import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8'),exists=p=>existsSync(new URL(p,root));
test('terminal local script and stylesheet references exist',()=>{const assets=[...read('core/terminal.html').matchAll(/(?:src|href)="(src\/[^"]+\.(?:js|css))"/g)].map(x=>x[1]);assert.ok(assets.length>0);for(const p of assets)assert.ok(exists(p),p)});
test('Dockerfile referenced Core sources exist and includes source directory',()=>{const docker=read('core/Dockerfile'),paths=[...docker.matchAll(/core\/[a-z-]+\.(?:mjs|js|html)/g)].map(x=>x[0]);assert.ok(paths.length>0);for(const p of paths)assert.ok(exists(p),p);assert.ok(docker.includes('src/ ./src/'))});

test('candidate terminal labels its own progress and explains the existing quantity bound',()=>{const h=read('core/terminal.html');assert.match(h,/<a href="\/progresso"[^>]*>PROGRESSO BETA<\/a>/);assert.match(h,/<input id="demoCount"[^>]*min="1" max="5" step="1"[^>]*aria-describedby="demoCountHint">/);assert.match(h,/id="demoCountHint">Valores fora de 1–5 bloqueiam o início do teste/)});
