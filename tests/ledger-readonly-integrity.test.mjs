import test from 'node:test';import assert from 'node:assert/strict';import '../src/demo-ledger.js';
const L=globalThis.AtlasDemoLedger,now=Date.parse('2026-12-09T12:00:00Z');
const row=(id,at=now,profit=-100,run='fixture')=>({id,at,cost:100,profit,run});
test('financial arithmetic in integer cents and chronological drawdown',()=>{const x=L.stats([row(3,now,50),row(1,now-2000,100),row(2,now-1000,-100)],now,'fixture');assert.deepEqual([x.total,x.stake,x.grossWin,x.grossLoss,x.drawdown,x.sessionLoss,x.win,x.loss],[50,300,150,100,100,100,2,1])});
test('Sao Paulo midnight, Monday and month boundaries',()=>{const t=Date.parse('2026-12-07T03:00:00Z');const x=L.stats([row(1,t-1),row(2,t,50),row(3,Date.parse('2026-12-01T02:59:59Z')),row(4,Date.parse('2026-12-01T03:00:00Z'))],t);assert.deepEqual([x.today,x.week,x.month,x.total,x.dayCount],[50,50,-150,-250,1])});
test('duplicate and future records fail closed',()=>{assert.throws(()=>L.stats([row(1),row(1)],now),/duplicado/);assert.throws(()=>L.stats([row(1,now+1)],now),/Relógio/);assert.throws(()=>L.stats(null,now),/inválido/)});
