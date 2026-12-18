import test from 'node:test';
import assert from 'node:assert/strict';
import {checkAccount} from '../../scripts/deriv-private-check.mjs';

const sample={mode:'DEMO',balance:123.45,transactions:[{amount:21}],checkedAt:100,balanceChanged:false};
for(const [label,args,configured,result,status] of [
  ['no implicit account',[],true,sample,'INVALID_ARGUMENT'],
  ['reject both accounts',['DEMO','REAL'],true,sample,'INVALID_ARGUMENT'],
  ['unconfigured account',['REAL'],false,sample,'NOT_CONFIGURED'],
  ['wrong mode',['REAL'],true,sample,'UNVERIFIED'],
  ['redact exception',['DEMO'],true,new Error('private'),'UNVERIFIED'],
  ['incomplete statement',['DEMO'],true,{...sample,transactions:null},'UNVERIFIED'],
  ['balance drift requires review',['DEMO'],true,{...sample,balanceChanged:true},'REVIEW_BALANCE'],
  ['empty statement and zero balance',['REAL'],true,{...sample,mode:'REAL',balance:0,transactions:[]},'READ_OK'],
  ['strip financial fields',['DEMO'],true,sample,'READ_OK']
]){
  test('private check: '+label,async()=>{
    const calls=[];
    const report=await checkAccount(args,{
      configured:()=>configured,
      read:async mode=>{calls.push(mode);if(result instanceof Error)throw result;return result},
      close:()=>calls.push('close')
    });
    assert.deepEqual(calls,configured && args.length===1?[args[0],'close']:['close']);
    assert.deepEqual(report,{mode:args[0]??null,execution:'disabled',status,
      ...(['READ_OK','REVIEW_BALANCE'].includes(status)?{checkedAt:100}:{})});
  });
}
