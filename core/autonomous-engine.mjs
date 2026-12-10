// Round 007: independent, read-only research engine. No broker or browser dependency.
import { feedReady } from './readiness.mjs';

export const ENGINE_SCHEMA = 'atlas.autonomous.research.v1';
const MAX_AGE_MS = 5000;
const MARKETS = Object.freeze(['R_100','R_75','R_50','R_25','R_10','RDBEAR','RDBULL']);
const timestamp = t => Number.isSafeInteger(t) && t > 0;

// Only accepts the public collector's readiness projection; never carries credentials.
export function createResearchEngine({ clock = Date.now } = {}) {
  if (typeof clock !== 'function') throw new TypeError('Invalid clock');
  let last = null;
  let paused = false;
  const readClock = () => { const t = clock(); if (!timestamp(t)) throw new Error('Invalid clock'); return t; };
  function observe(input) {
    const now = readClock();
    if (!input || !timestamp(input.checkedAt) || input.checkedAt > now ||
        now - input.checkedAt > MAX_AGE_MS ||
        (last && input.checkedAt <= last.checkedAt)) return false;
    // Copy only fields required for the readiness decision. No orders, account or tokens.
    if (typeof input.healthy !== 'boolean' || !['idle','connecting','retry','live'].includes(input.phase) ||
        !Array.isArray(input.markets) || input.markets.length !== MARKETS.length) return false;
    const seen = new Set();
    const markets = [];
    for (const m of input.markets) {
      if (!m || !MARKETS.includes(m.market) || seen.has(m.market) ||
          !Number.isSafeInteger(m.count) || m.count < 0 ||
          !Number.isSafeInteger(m.gaps) || m.gaps < 0 || m.gaps > m.count ||
          !['fresh','delayed','stale','empty'].includes(m.quality) ||
          !(m.age === null || (Number.isSafeInteger(m.age) && m.age >= 0))) return false;
      seen.add(m.market);
      markets.push({market:m.market,count:m.count,gaps:m.gaps,quality:m.quality,age:m.age});
    }
    last = {checkedAt:input.checkedAt,healthy:input.healthy,phase:input.phase,markets};
    return true;
  }
  function snapshot() {
    const now = readClock();
    const elapsed = last ? now - last.checkedAt : null;
    const fresh = elapsed !== null && elapsed >= 0 && elapsed <= MAX_AGE_MS;
    const markets = last ? last.markets.map(m => ({...m,age:m.age === null || elapsed < 0 ? null : m.age + elapsed})) : [];
    const ready = fresh && feedReady({healthy:last.healthy,phase:last.phase,markets});
    const state = paused ? 'PAUSED' : ready ? 'RESEARCH_READY' : 'WAITING_FEED';
    return {schema:ENGINE_SCHEMA,state,execution:'disabled',mode:'public_research',checkedAt:now,
      observedAt:last?.checkedAt ?? null,feedReady:ready,markets,
      reason:paused?'manual_pause':!last?'no_observation':!fresh?'stale_observation':!ready?'feed_not_ready':'public_feed_ready'};
  }
  return Object.freeze({observe,snapshot,pause(){paused=true;},resumeResearch(){paused=false;}});
}
