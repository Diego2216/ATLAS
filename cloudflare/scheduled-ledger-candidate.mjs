// Isolated technical observation ledger; no runtime wiring or scheduled execution.
const states=['VERIFIED','FIXTURE_MISMATCH','UNAVAILABLE'];
const validSlot=slot=>Number.isSafeInteger(slot)&&slot>0&&slot%900000===0;
const exact=(value,keys)=>value!==null&&typeof value==='object'&&Object.getPrototypeOf(value)===Object.prototype&&Reflect.ownKeys(value).length===keys.length&&keys.every(k=>Object.hasOwn(value,k)&&Object.hasOwn(Object.getOwnPropertyDescriptor(value,k),'value'));
function check(report){
 if(!exact(report,['schema','scope','slot','state','execution','operationalReady','cloudValidated'])||report.schema!=='atlas.cloud.scheduled-fixture.v1'||report.scope!=='technical-probe'||report.execution!=='disabled'||report.operationalReady!==false||report.cloudValidated!==false||!validSlot(report.slot)||!states.includes(report.state))throw Error('Invalid synthetic observation');
 return {slot:report.slot,state:report.state};
}
export function createScheduledLedger(db){
 if(!db||typeof db.prepare!=='function')throw Error('Missing test binding');
 return Object.freeze({async record(report){
  const {slot,state}=check(report);
  const result=await db.prepare('INSERT INTO technical_observations(slot,state) VALUES(?,?) ON CONFLICT(slot) DO NOTHING').bind(slot,state).run();
  if(result?.success!==true||![0,1].includes(result.meta?.changes))throw Error('Unconfirmed write');
  const row=await db.prepare('SELECT slot,state FROM technical_observations WHERE slot = ?').bind(slot).first();
  if(!exact(row,['slot','state'])||row.slot!==slot||!states.includes(row.state)||(result.meta.changes===1&&row.state!==state))throw Error('Unconfirmed observation');
  return {slot,state:row.state,outcome:row.state!==state?'CONFLICT':result.meta.changes===1?'CREATED':'DUPLICATE',source:'synthetic-fixtures',cloudValidated:false,quotaEnforced:false};
 }});
}
