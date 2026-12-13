// Offline projection of explicitly supplied technical evidence; no provider calls.
const policy = Object.freeze({
  cloudflare: ['build','storage'], render: ['configuration','health'], github: ['repository','ci']
});
const validTime = n => Number.isSafeInteger(n) && n > 0;
export function projectInfrastructure(samples, now, maxAgeMs = 300000) {
  if (!validTime(now) || !Number.isSafeInteger(maxAgeMs) || maxAgeMs < 1 || maxAgeMs > 3600000 || !Array.isArray(samples) || samples.length > 6) throw Error('Invalid review window');
  const rows = Object.entries(policy).flatMap(([provider, checks]) => checks.map(check => ({provider, check, state:'UNKNOWN', at:null})));
  const seen = new Set();
  for (const sample of samples) {
    if (!sample || Object.getPrototypeOf(sample) !== Object.prototype || Reflect.ownKeys(sample).length !== 4 || !['provider','check','state','at'].every(k => Object.hasOwn(sample,k) && Object.hasOwn(Object.getOwnPropertyDescriptor(sample,k),'value'))) throw Error('Invalid observation');
    const row = rows.find(r => r.provider === sample.provider && r.check === sample.check);
    if (!row || seen.has(row) || !['PASS','FAIL','UNKNOWN'].includes(sample.state) || !validTime(sample.at) || sample.at > now) throw Error('Invalid observation');
    seen.add(row);
    row.at = sample.at;
    row.state = now - sample.at > maxAgeMs ? 'STALE' : sample.state;
  }
  const alerts = rows.filter(r => r.state !== 'PASS').map(r => ({provider:r.provider, check:r.check, code:r.state === 'FAIL' ? 'CHECK_FAILED' : r.state === 'STALE' ? 'EVIDENCE_EXPIRED' : 'EVIDENCE_MISSING'}));
  return {schema:'atlas.infrastructure.review.v1', rows, alerts, confirmed:rows.filter(r => r.state === 'PASS').length, total:rows.length, continuousAvailabilityVerified:false, deliveryEnabled:false, execution:'disabled'};
}
