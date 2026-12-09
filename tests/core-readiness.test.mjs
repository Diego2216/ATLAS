import test from 'node:test';import assert from 'node:assert/strict';import {feedReady} from '../core/readiness.mjs';
const markets=['R_100','R_75','R_50','R_25','R_10','RDBEAR','RDBULL'].map(market=>({market,count:10,age:100,quality:'fresh'}));
const state={healthy:true,phase:'live',markets};
test('all seven recent markets in live phase are ready',()=>assert.equal(feedReady(state),true));
test('retained ticks cannot mark reconnecting feed ready',()=>{for(const phase of ['retry','idle','connecting'])assert.equal(feedReady({...state,phase}),false)});
test('fault and incomplete or duplicate catalog never ready',()=>{assert.equal(feedReady({...state,healthy:false}),false);assert.equal(feedReady({...state,markets:markets.slice(1)}),false);assert.equal(feedReady({...state,markets:markets.map(()=>markets[0])}),false)});
test('inconsistent market age and count fail closed',()=>{for(const patch of [{age:5001},{age:null},{age:-1},{count:0},{quality:'stale'}])assert.equal(feedReady({...state,markets:markets.map((m,i)=>i?m:{...m,...patch})}),false)});
