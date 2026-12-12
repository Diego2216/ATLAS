// Disposable technical fixtures only. No production binding or HTTP route.
const validId=id=>typeof id==='string'&&/^fixture-[a-z0-9-]{1,40}$/.test(id);
const validTime=t=>Number.isSafeInteger(t)&&t>0;
const validState=s=>s==='RESPONDING'||s==='UNAVAILABLE';
function validate(row){
 if(!row||Object.keys(row).sort().join(',')!=='observedAt,probeId,state'||!validId(row.probeId)||!validTime(row.observedAt)||!validState(row.state))throw Error('Invalid technical fixture');
 return {probeId:row.probeId,observedAt:row.observedAt,state:row.state};
}
export function createProbeStore(db){
 if(!db||typeof db.prepare!=='function')throw Error('Missing disposable D1 binding');
 async function read(id){
  if(!validId(id))throw Error('Invalid fixture identifier');
  const row=await db.prepare('SELECT probe_id AS probeId, observed_at AS observedAt, state FROM technical_probe WHERE probe_id = ?').bind(id).first();
  if(row===null)return null;
  const result=validate(row);if(result.probeId!==id)throw Error('Fixture identity mismatch');return result;
 }
 async function record(input){
  const row=validate(input);
  const result=await db.prepare('INSERT INTO technical_probe(probe_id,observed_at,state) VALUES(?,?,?) ON CONFLICT(probe_id) DO NOTHING').bind(row.probeId,row.observedAt,row.state).run();
  if(result?.success!==true||![0,1].includes(result.meta?.changes))throw Error('Write not confirmed');
  const observed=await read(row.probeId);
  if(!observed||observed.observedAt!==row.observedAt||observed.state!==row.state)throw Error('Fixture conflict or write not confirmed');
  return {created:result.meta.changes===1,record:observed};
 }
 return Object.freeze({read,record});
}
