// Round 013: offline reconciliation review. No network, dispatch, settlement write or auto-resume.
const validId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,128}$/.test(x);
const account=x=>typeof x==='string'&&/^DOT[0-9]{1,32}$/.test(x);
const contract=x=>typeof x==='string'&&/^[1-9][0-9]{0,31}$/.test(x);
const cost=x=>Number.isSafeInteger(x)&&x>0&&x<=100000000;
export function reviewPending(pending,references){
 if(!Array.isArray(pending)||!Array.isArray(references)||pending.length>1000||references.length>1000)throw Error('Invalid review input');
 const seen=new Set(),bindings=new Set(),index=new Map();
 for(const r of references){
  if(!r||!account(r.account)||!contract(r.contractId)||!cost(r.cost)||!['open','settled'].includes(r.state)||
    (r.state==='settled'&&(!Number.isSafeInteger(r.profit)||r.profit< -r.cost||r.profit>100000000)))throw Error('Invalid reference');
  const key=r.account+':'+r.contractId;if(index.has(key))throw Error('Duplicate reference');index.set(key,r);
 }
 const rows=[];
 for(const p of pending){
  if(!p||!validId(p.id)||seen.has(p.id)||!account(p.account)||!cost(p.cost)||!Number.isSafeInteger(p.createdAt)||p.createdAt<=0||
    !(p.contractId===null||contract(p.contractId)))throw Error('Invalid pending record');
  seen.add(p.id);
  let state='MANUAL_REVIEW';
  if(p.contractId!==null){
   const key=p.account+':'+p.contractId;if(bindings.has(key))throw Error('Duplicate pending binding');bindings.add(key);
   const r=index.get(key);
   state=!r?'REFERENCE_MISSING':r.cost!==p.cost?'CONFLICT':r.state==='open'?'STILL_OPEN':'SETTLEMENT_REVIEW';
  }
  rows.push({id:p.id,state,requiresReview:true});
 }
 return {schema:'atlas.autonomous.reconciliation.v1',mode:'offline_review',execution:'disabled',pending:rows.length,rows,
  coverageVerified:false,canResume:false};
}
