import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const terminal=readFileSync(new URL('../core/terminal.html',import.meta.url),'utf8');
const adapter=readFileSync(new URL('../src/interface-next.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/interface-next.css',import.meta.url),'utf8');
test('NEXT preserves original terminal markup and scripts exactly',()=>{
 const old=terminal.replace('<link rel="stylesheet" href="src/interface-next.css">','').replace('<script src="src/interface-next.js"></script>','');
 assert.equal(createHash('sha256').update(old).digest('hex'),'d036bbfb7cae4cf4d32a51cdc8bcfb4ffc90c83143fe8f42b2b28c4a8fa8f038');
 assert.equal(new Set([...old.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])).size,262);
});
test('NEXT adapter syntax, element references and theme declarations',()=>{
 new Script(adapter);
 const ids=new Set([...terminal.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
 for(const m of adapter.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.has(m[1]),m[1]);
 for(const theme of ['aurora','emerald','quantum','titanium','nebula'])assert.ok(css.includes('data-next-theme='+theme));
 assert.ok(css.includes('data-account-mode=real'));
 assert.ok(css.includes('prefers-reduced-motion:reduce'));
 assert.doesNotMatch(adapter,/\bfetch\s*\(|\.request\s*\(|\bWebSocket\b|demoRunStart[^;\n]*\.click\s*\(/);
});
