// Local candidate for technical health only. Not imported by the deployed Worker.
import {CRON} from './scheduled-probe-candidate.mjs';
import {recordSyntheticObservation} from './observation-review.mjs';
const SLOT=900000, MAX_LAG=300000;
const validSlot=n=>Number.isSafeInteger(n)&&n>0&&n%SLOT===0;
const result=(slot,state)=>({slot,state,source:'synthetic-fixtures',cloudValidated:false,providerQuotaEnforced:false});
export async function runCandidateSlot(db,input){
 const {cron,scheduledTime:slot,now,readFixture}=input??{};
 if(cron!==CRON||!validSlot(slot)||!Number.isSafeInteger(now)||now<slot||now-slot>MAX_LAG||typeof readFixture!=='function')throw Error('Invalid local schedule');
 try{
  const claim=await db.prepare('INSERT INTO technical_slot_claims(slot) VALUES(?) ON CONFLICT(slot) DO NOTHING').bind(slot).run();
  if(claim?.success!==true||![0,1].includes(claim.meta?.changes))return result(slot,'CLAIM_UNCONFIRMED');
  if(claim.meta.changes===0)return result(slot,'ALREADY_RESERVED');
  const saved=await recordSyntheticObservation(db,{cron,scheduledTime:slot,now,readFixture});
  return result(slot,saved.outcome==='CREATED'?'RECORDED':'REVIEW_REQUIRED');
 }catch{return result(slot,'REVIEW_REQUIRED')}
}
// Read-only inspection of incomplete work. Never retry or clear reservations automatically.
export async function inspectCandidateSlot(db,slot){
 if(!validSlot(slot))throw Error('Invalid slot');
 const row=await db.prepare('SELECT c.slot,o.state FROM technical_slot_claims c LEFT JOIN technical_observations o ON c.slot=o.slot WHERE c.slot=?').bind(slot).first();
 if(row===null)return result(slot,'UNRESERVED');
 if(!row||row.slot!==slot||![null,'VERIFIED','FIXTURE_MISMATCH','UNAVAILABLE'].includes(row.state))throw Error('Unconfirmed inspection');
 return result(slot,row.state===null?'INCOMPLETE':row.state);
}
