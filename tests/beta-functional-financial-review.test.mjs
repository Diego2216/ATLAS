import test from 'node:test';import assert from 'node:assert/strict';import '../src/demo-ledger.js';const L=globalThis.AtlasDemoLedger;
const now=Date.parse('2026-12-09T12:00:00Z'),row={id:1,at:now,cost:35,profit:12,run:'fixture'};
test('reference review matches explicit contract ID and leaves records untouched',()=>{const rows=[row],ref=[{contractId:1,cost:35,profit:12}],before=JSON.stringify({rows,ref});assert.deepEqual(L.reviewReference(rows,ref),{matched:1,unmatchedLocal:0,unmatchedReference:0,amountMismatch:0,coverageVerified:false,mode:'read_only'});assert.equal(JSON.stringify({rows,ref}),before)});
test('reference discrepancies counted separately, no inference of coverage',()=>{const x=L.reviewReference([row,{...row,id:2}], [{contractId:1,cost:35,profit:-35},{contractId:3,cost:35,profit:12}]);assert.deepEqual(x,{matched:0,unmatchedLocal:1,unmatchedReference:1,amountMismatch:1,coverageVerified:false,mode:'read_only'})});
test('transaction IDs are not contract IDs',()=>assert.throws(()=>L.reviewReference([row],[{transactionId:1,cost:35,profit:12}])));
test('ambiguous reference IDs rejected',()=>assert.throws(()=>L.reviewReference([row],[{contractId:1,cost:35,profit:12},{contractId:1,cost:35,profit:12}])));
test('empty comparison never claims external verification',()=>assert.equal(L.reviewReference([],[]).coverageVerified,false));
