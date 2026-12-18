/* Offline configuration model. No broker transport, execution, or authorization. */
const MODES = new Set(['DEMO', 'REAL']);
const STAKE_MODES = new Set(['BROKER_MINIMUM', 'MANUAL']);
const LIMITS = Object.freeze(['capitalMinor','sessionLossMinor','dayLossMinor','weekLossMinor','monthLossMinor','dailyOperations']);
const money = x => Number.isSafeInteger(x) && x > 0;
const currency = x => typeof x === 'string' && /^[A-Z]{3}$/.test(x);
const contextKey = x => typeof x === 'string' && /^[A-Z0-9_:.-]{1,120}$/.test(x);

export function draftRiskProfile(mode, unit = 'USD') {
  if (!MODES.has(mode) || !currency(unit)) throw new Error('INVALID_PROFILE_CONTEXT');
  return Object.freeze({ mode, currency: unit, revision: 1, stakeMode:'BROKER_MINIMUM',
    manualStakeMinor:null, limits:Object.freeze(Object.fromEntries(LIMITS.map(k=>[k,null]))) });
}
export function validateRiskProfile(input) {
  if (!MODES.has(input?.mode) || !currency(input.currency) || !money(input.revision) ||
      !STAKE_MODES.has(input.stakeMode) || !input.limits || typeof input.limits !== 'object' ||
      Array.isArray(input.limits) || Object.keys(input.limits).some(k=>!LIMITS.includes(k))) {
    throw new Error('INVALID_RISK_PROFILE');
  }
  const limits = {};
  for (const k of LIMITS) {
    const v = input.limits[k];
    if (v !== null && !money(v)) throw new Error('INVALID_LIMIT');
    limits[k] = v;
  }
  if (input.stakeMode === 'MANUAL' ? !money(input.manualStakeMinor) : input.manualStakeMinor !== null)
    throw new Error('INVALID_STAKE_CONFIGURATION');
  return Object.freeze({ mode:input.mode,currency:input.currency,revision:input.revision,
    stakeMode:input.stakeMode,manualStakeMinor:input.manualStakeMinor,limits:Object.freeze(limits) });
}
export function reviseRiskProfile(current, changes) {
  const profile=validateRiskProfile(current);
  if (!changes || typeof changes!=='object' || Array.isArray(changes) ||
      Object.keys(changes).some(k=>!['stakeMode','manualStakeMinor','limits'].includes(k))) {
    throw new Error('INVALID_PROFILE_CHANGE');
  }
  if (changes.limits !== undefined && (!changes.limits || typeof changes.limits!=='object' || Array.isArray(changes.limits)))
    throw new Error('INVALID_PROFILE_CHANGE');
  if (profile.revision === Number.MAX_SAFE_INTEGER) throw new Error('REVISION_LIMIT');
  return validateRiskProfile({ ...profile, ...changes, revision: profile.revision+1,
    limits:{...profile.limits,...changes.limits} });
}
/**
 * The broker range must be produced later by a trusted, account-specific adapter.
 * This module never fetches or verifies that evidence over a network itself.
 */
export function previewRiskProfile(input, brokerRange, { now, expectedContext }={}) {
  const p=validateRiskProfile(input), reasons=[];
  if (!Number.isSafeInteger(now) || now<0 || !contextKey(expectedContext)) throw new Error('INVALID_PREVIEW_CONTEXT');
  let proposedStakeMinor=null;
  if (!brokerRange || brokerRange.mode!==p.mode || brokerRange.currency!==p.currency ||
      brokerRange.context!==expectedContext || !money(brokerRange.minimumMinor) ||
      !money(brokerRange.maximumMinor) || brokerRange.maximumMinor<brokerRange.minimumMinor ||
      !Number.isSafeInteger(brokerRange.observedAt) || brokerRange.observedAt<0 ||
      brokerRange.observedAt>now || now-brokerRange.observedAt>15000) {
    reasons.push('BROKER_RANGE_UNAVAILABLE');
  } else {
    proposedStakeMinor = p.stakeMode==='BROKER_MINIMUM' ? brokerRange.minimumMinor : p.manualStakeMinor;
    if (proposedStakeMinor<brokerRange.minimumMinor || proposedStakeMinor>brokerRange.maximumMinor)
      reasons.push('STAKE_OUTSIDE_BROKER_RANGE');
  }
  // A blank draft is not permission for real-money exposure. No default capital
  // or loss limits are invented; the operator supplies these before activation.
  if (p.mode==='REAL') {
    for (const k of ['capitalMinor','sessionLossMinor','dayLossMinor']) {
      if (p.limits[k]===null) reasons.push('REQUIRED_'+k.toUpperCase());
    }
  }
  if (proposedStakeMinor!==null) {
    for (const k of ['capitalMinor','sessionLossMinor','dayLossMinor','weekLossMinor','monthLossMinor']) {
      if (p.limits[k]!==null && proposedStakeMinor>p.limits[k]) reasons.push('STAKE_EXCEEDS_'+k.toUpperCase());
    }
  }
  return Object.freeze({ mode:p.mode, currency:p.currency, revision:p.revision,
    execution:'OFFLINE_CONFIGURATION_ONLY', proposedStakeMinor,
    configurationComplete:reasons.length===0, reasons:Object.freeze(reasons), liveExecutionAllowed:false });
}
