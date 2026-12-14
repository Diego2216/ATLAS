// Technical fixture only. Candidate adapter, not imported by deployed Worker.
const SLOT=900000, LAG=300000;
const validSlot=n=>Number.isSafeInteger(n)&&n>0&&n%SLOT===0;
const result=(slot,state)=>({schema:'atlas.technical.runtime-candidate.v1',slot,state,cloudValidated:false,execution:'disabled'});
export async function handleTechnicalSchedule(event,env,now=Date.now()){
 const slot=event?.scheduledTime;
 if(event?.cron!=='*/15 * * * *'||!validSlot(slot)||!Number.isSafeInteger(now)||now<slot||now-slot>LAG)throw Error('Invalid schedule');
 const db=env?.DB;
 if(typeof db?.prepare!=='function')return result(slot,'BINDING_UNAVAILABLE');
 try{
  const claim=await db.prepare('INSERT INTO technical_runtime_checks(slot,state) VALUES(?,?) ON CONFLICT(slot) DO NOTHING').bind(slot,'INCOMPLETE').run();
  if(claim?.success!==true||![0,1].includes(claim.meta?.changes))return result(slot,'REVIEW_REQUIRED');
  if(claim.meta.changes===0)return result(slot,'ALREADY_RESERVED');
  let state='UNAVAILABLE';
  try{
   const row=await db.prepare('SELECT probe_id AS probeId, observed_at AS observedAt, state FROM technical_probe WHERE probe_id = ?').bind('fixture-001').first();
   state=row?.probeId==='fixture-001'&&row.observedAt===1797092160000&&row.state==='RESPONDING'?'VERIFIED':'FIXTURE_MISMATCH';
  }catch{}
  const saved=await db.prepare('UPDATE technical_runtime_checks SET state=? WHERE slot=? AND state=?').bind(state,slot,'INCOMPLETE').run();
  if(saved?.success!==true||saved.meta?.changes!==1)return result(slot,'REVIEW_REQUIRED');
  return result(slot,state);
 }catch{return result(slot,'REVIEW_REQUIRED')}
}
