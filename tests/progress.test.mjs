import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import '../core/progress.js';
const parse=globalThis.AtlasProgress.parseBacklog,fixture=Array.from({length:12},(_,s)=>'## '+(s+1)+'. Sector\n'+Array.from({length:10},(_,i)=>'| '+String(s*10+i+1).padStart(3,'0')+' | Fixture | '+(i===0?'V':i===1?'A':'P')+' | Evidence |').join('\n')).join('\n');
test('strict 120 task progress and weighted score',()=>{const x=parse(fixture);assert.equal(x.total.total,120);assert.equal(x.total.advance,50);assert.equal(x.total.validated,10);assert.equal(x.total.started,90);assert.equal(x.sectors.length,12)});
test('all A and all V endpoints',()=>{assert.equal(parse(fixture.replace(/\| [VPA] \|/g,'| A |')).total.advance,0);assert.equal(parse(fixture.replace(/\| [VPA] \|/g,'| V |')).total.advance,100)});
test('incomplete, duplicate and invalid state rejected',()=>{assert.throws(()=>parse(fixture.replace(/^\| 001 .*$/m,'')));assert.throws(()=>parse(fixture.replace('| 002 |','| 001 |')));assert.throws(()=>parse(fixture.replace('| V |','| X |')))});
test('static page references local script and refresh',()=>{const html=readFileSync(new URL('../core/progress.html',import.meta.url),'utf8');assert.match(html,/src="\/progress.js"/);assert.match(html,/id="refresh"/)});

test('rejects tasks assigned to the wrong sector',()=>{assert.throws(()=>parse(fixture.replace('## 1. Sector','## 2. Sector')),/Identidade/);});
test('rejects out-of-range task and sector identifiers',()=>{assert.throws(()=>parse(fixture.replace('| 001 |','| 121 |')),/Identidade/);assert.throws(()=>parse(fixture.replace('## 12. Sector','## 13. Sector')),/Setor/);});
test('rejects non-text and oversized inputs',()=>{assert.throws(()=>parse(null),/Backlog/);assert.throws(()=>parse('x'.repeat(250001)),/Backlog/);});
test('accepts CRLF without changing counts',()=>{assert.deepEqual(parse(fixture.replace(/\n/g,'\r\n')),parse(fixture));});
test('all partial tasks are not validated',()=>{const x=parse(fixture.replace(/\| [VPA] \|/g,'| P |'));assert.equal(x.total.advance,50);assert.equal(x.total.validated,0);assert.equal(x.total.started,100);});
