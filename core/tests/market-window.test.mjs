import test from 'node:test';
import assert from 'node:assert/strict';
import {marketWindow} from '../market-window.mjs';

const sample=n=>Array.from({length:n},(_,epoch)=>({epoch,digit:epoch%10,session:'s',generation:2}));
test('distribution limits window and suppresses small-sample chi-square',()=>{
  const full=marketWindow(sample(150),'s',2);
  assert.equal(full.n,100);
  assert.equal(full.chi2,0);
  assert.deepEqual(full.counts,Array(10).fill(10));
  assert.equal(marketWindow(sample(49),'s',2).chi2,null);
});
test('gap resets repetitions, reconnect and restart isolate history',()=>{
  const rows=sample(10);
  rows[7].gap=1;
  rows[8].digit=rows[9].digit=7;
  assert.equal(marketWindow(rows,'s',2).last,3);
  assert.equal(marketWindow(rows,'s',3).n,0);
  assert.equal(marketWindow(rows,'new',2).n,0);
  rows[8].epoch=rows[9].epoch;
  assert.equal(marketWindow(rows,'s',2).n,1);
});
