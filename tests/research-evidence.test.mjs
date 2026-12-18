import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateChronology as evaluate } from '../src/research-evidence.js';
const epoch = 1800000000;
const c = { market: 'R_100', c: 'DIFFER', b: 5 };
function make(n = 200, session = 'example', offset = 0) {
  const rows = Array.from({ length: n }, (_, i) => ({
    ...c, source: 'public', session, runId: 1, generation: 1,
    epoch: epoch + offset + i, at: (epoch + offset + i) * 1000,
    d: i % 10, win: i % 10 !== 5, baseline: 0.9
  }));
  return { schema: 'atlas.operational.research.v1', session, rows,
    events: [{ type: 'start', runId: 1, at: (epoch + offset - 1) * 1000 }], manualRows: [] };
}
test('chronological blocks are disjoint with descriptive baseline and rates', () => {
  const r = evaluate([make()], c);
  assert.equal(r.status, 'DESCRIPTIVE_ONLY');
  assert.deepEqual(r.blocks.map(b => b.samples), [100,50,50]);
  assert.deepEqual(r.blocks.map(b => b.wins), [90,45,45]);
  assert.ok(r.blocks[0].lastEpoch < r.blocks[1].firstEpoch);
  assert.ok(r.blocks[1].lastEpoch < r.blocks[2].firstEpoch);
  assert.equal(r.baseline, 0.9);
  assert.ok(r.blocks[2].wilson95[0] < 0.9);
});
test('insufficient data never discloses partial block results', () => {
  const r = evaluate([make(199)], c);
  assert.equal(r.status, 'INSUFFICIENT_SAMPLE');
  assert.deepEqual(r.blocks, []);
});
test('late segment not concealed by early rate', () => {
  const a = make();
  a.rows.slice(150).forEach(r => { r.d = 5; r.win = false; });
  assert.equal(evaluate([a], c).blocks[2].rate, 0);
});
test('archives ordered by source timestamps rather than submission', () => {
  const a = make(100, 'a'), b = make(100, 'b', 100);
  assert.deepEqual(evaluate([b,a], c), evaluate([a,b], c));
});
test('duplicate evidence across sessions requires review', () => {
  const r = evaluate([make(), make(200,'copy')], c);
  assert.equal(r.status, 'INTEGRITY_REVIEW');
  assert.equal(r.integrity.duplicates, 200);
  assert.deepEqual(r.blocks, []);
});
test('conflicting duplicate requires review', () => {
  const a = make(), b = make(1,'copy');
  b.rows[0].d=5; b.rows[0].win=false;
  const r = evaluate([a,b], c);
  assert.equal(r.integrity.conflicts, 1);
  assert.equal(r.status, 'INTEGRITY_REVIEW');
});
test('wrong classification detected', () => {
  const a = make(); a.rows[0].win=false;
  assert.equal(evaluate([a], c).status, 'INTEGRITY_REVIEW');
});
test('source gap detected within run', () => {
  const a = make(); a.rows.splice(10,4);
  assert.equal(evaluate([a], c).integrity.gaps, 1);
  assert.equal(evaluate([a], c).status,'INTEGRITY_REVIEW');
});
test('out-of-order evidence requires review', () => {
  const a=make(); [a.rows[0], a.rows[1]]=[a.rows[1],a.rows[0]];
  assert.equal(evaluate([a],c).status,'INTEGRITY_REVIEW');
});
test('missing start event requires review', () => {
  const a=make(); a.events=[];
  assert.equal(evaluate([a],c).integrity.missingStart,200);
});
test('manual outcomes excluded, metadata not exported', () => {
  const a=make(200,'private-session-value');
  a.token='not-for-report'; a.manualRows=[{win:true}];
  const r=evaluate([a],{...c,token:'also-private'});
  assert.equal(r.integrity.manualExcluded,1);
  assert.equal(r.sampleCount,200);
  assert.doesNotMatch(JSON.stringify(r),/private-session-value|not-for-report|also-private/);
});
test('reject invalid context and impossible barriers', () => {
  assert.throws(()=>evaluate([make()],{...c,c:'OVER',b:9}),/Contexto/);
  assert.throws(()=>evaluate([make()],{...c,market:'UNKNOWN'}),/Contexto/);
});
test('reject oversized or unrecognized archives', () => {
  assert.throws(()=>evaluate([make(1001)],c),/incompatível/);
  assert.throws(()=>evaluate([],c),/1 a 50/);
  assert.throws(()=>evaluate([{...make(),schema:'other'}],c),/incompatível/);
});
test('duplicate start event rejected', () => {
  const a=make(); a.events.push({...a.events[0]});
  assert.throws(()=>evaluate([a],c),/início/);
});
test('unselected context never pooled with selected context', () => {
  const r=evaluate([make()],{...c,b:1});
  assert.equal(r.sampleCount,0);
  assert.equal(r.status,'INSUFFICIENT_SAMPLE');
});
test('CLI reads a local archive and outputs only aggregate evidence', async () => {
  const { mkdtemp, writeFile, rm } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { spawnSync } = await import('node:child_process');
  const dir = await mkdtemp(join(tmpdir(), 'atlas-evidence-test-'));
  try {
    const path = join(dir, 'paper.json');
    await writeFile(path, JSON.stringify(make()));
    const run = spawnSync(process.execPath, ['scripts/research-evidence.mjs',path,c.market,c.c,String(c.b)], { encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
    assert.equal(JSON.parse(run.stdout).status, 'DESCRIPTIVE_ONLY');
    assert.doesNotMatch(run.stdout, /example|paper\.json/);
  } finally { await rm(dir, { recursive:true,force:true }); }
});
test('CLI fails closed on missing arguments and does not output JSON', async () => {
  const { spawnSync } = await import('node:child_process');
  const run = spawnSync(process.execPath, ['scripts/research-evidence.mjs'], { encoding: 'utf8' });
  assert.equal(run.status, 1);
  assert.equal(run.stdout, '');
  assert.match(run.stderr, /Uso:/);
});
