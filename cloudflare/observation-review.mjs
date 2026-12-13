// Offline technical observations only. No scheduler, remote writes, deletion or market data.
import {simulateScheduledProbe,summarizeScheduledFixtures} from './scheduled-probe-candidate.mjs';
import {createScheduledLedger} from './scheduled-ledger-candidate.mjs';
const DAY=86400000, SLOT=900000, RETENTION=7;
const validSlot=n=>Number.isSafeInteger(n)&&n>0&&n%SLOT===0;
const states=['VERIFIED','FIXTURE_MISMATCH','UNAVAILABLE'];
function dayStart(day){if(!Number.isSafeInteger(day)||day<1||day>=Math.floor(Number.MAX_SAFE_INTEGER/DAY))throw Error('Invalid UTC day');return day*DAY}
function toReport(row){if(!row||Object.getPrototypeOf(row)!==Object.prototype||Reflect.ownKeys(row).length!==2||!['slot','state'].every(k=>Object.hasOwn(row,k)&&Object.hasOwn(Object.getOwnPropertyDescriptor(row,k),'value'))||!validSlot(row.slot)||!states.includes(row.state))throw Error('Invalid stored observation');return {schema:'atlas.cloud.scheduled-fixture.v1',scope:'technical-probe',slot:row.slot,state:row.state,execution:'disabled',operationalReady:false,cloudValidated:false}}
export async function recordSyntheticObservation(db,input){const report=await simulateScheduledProbe(input);return createScheduledLedger(db).record(report)}
export async function reviewSyntheticDay(db,day){
 const start=dayStart(day);const result=await db.prepare('SELECT slot,state FROM technical_observations WHERE slot >= ? AND slot < ? ORDER BY slot LIMIT 97').bind(start,start+DAY).all();
 if(result?.success!==true||!Array.isArray(result.results)||result.results.length>96)throw Error('Unconfirmed day read');
 const rows=result.results.map(toReport);for(let i=1;i<rows.length;i++)if(rows[i].slot<=rows[i-1].slot)throw Error('Invalid stored order');
 return summarizeScheduledFixtures(rows,day);
}
// Count only, never delete; keep current UTC day and six previous days.
export async function previewRetention(db,day){
 const start=dayStart(day);if(day<RETENTION)throw Error('Invalid retention day');const cutoff=start-(RETENTION-1)*DAY;
 const row=await db.prepare('SELECT COUNT(*) AS n FROM technical_observations WHERE slot < ?').bind(cutoff).first();
 if(!row||!Number.isSafeInteger(row.n)||row.n<0)throw Error('Unconfirmed retention count');
 return {schema:'atlas.cloud.retention-preview.v1',retentionDays:RETENTION,cutoff,eligibleRows:row.n,deletionExecuted:false,cloudValidated:false,quotaEnforced:false};
}
