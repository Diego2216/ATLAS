import test from 'node:test';
import assert from 'node:assert/strict';
import {auditHealth} from '../src/core-health-audit.js';
const now=1700000000000;
function fixture(){return {service:'atlas-core',execution:'disabled',healthy:true,storage:'ephemeral',ready:true,checkedAt:now,markets:['R_100','R_75','R_50','R_25','R_10','RDBEAR','RDBULL'].map(market=>({market,count:100,gaps:0,age:200,quality:'fresh'}))}}
test('healthy preview is not proof of persistence',()=>assert.deepEqual(auditHealth(fixture(),now),{ok:true,issues:[],persistentStorageVerified:false}));
test('rejects stale timestamp',()=>assert.ok(auditHealth({...fixture(),checkedAt:now-61000},now).issues.includes('health_timestamp_invalid_or_stale')));
test('rejects execution enabled',()=>assert.ok(auditHealth({...fixture(),execution:'enabled'},now).issues.includes('execution_not_disabled')));
test('rejects stale feed even when ready flag is true',()=>{const p=fixture();p.markets[0].age=6000;assert.ok(auditHealth(p,now).issues.includes('feed_not_fresh'))});
test('rejects duplicate market',()=>{const p=fixture();p.markets[1].market=p.markets[0].market;assert.ok(auditHealth(p,now).issues.includes('market_coverage_invalid'))});
test('rejects impossible counter values',()=>{const p=fixture();p.markets[0].gaps=101;assert.ok(auditHealth(p,now).issues.includes('invalid_counters'))});
test('rejects missing feed visibility',()=>assert.ok(auditHealth({...fixture(),storage:'configured'},now).issues.includes('public_feed_visibility_unavailable')));
test('rejects invalid payload',()=>assert.equal(auditHealth(null,now).ok,false));
test('rejects empty market',()=>{const p=fixture();p.markets[0].count=0;assert.equal(auditHealth(p,now).ok,false)});
