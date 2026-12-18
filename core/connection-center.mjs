import {randomUUID} from 'node:crypto';
import {createOperationControl} from './operation-control.mjs';
import {draftRiskProfile,reviseRiskProfile} from './risk-profile.mjs';

// Per-process simulation. No command here can reach the broker.
export function createCenter({reader,health,statistics=()=>[],now=Date.now}) {
  const boot = randomUUID();
  const slots = new Map(['DEMO','REAL'].map(mode=>[mode,{
    controller:createOperationControl({mode,now}),profile:draftRiskProfile(mode),runId:null
  }]));
  function tick() {
    const ok = health().ready === true;
    for (const {controller} of slots.values()) controller.setHealth(ok);
  }
  function status() {
    tick();
    return {boot,execution:'disabled',feed:health(),markets:statistics(),accounts:Array.from(slots,([mode,s])=>({
      mode,configured:reader.configured(mode),profile:s.profile,control:s.controller.snapshot()
    }))};
  }
  async function handle(input) {
    const slot = slots.get(input?.mode);
    if (!slot) return {error:'INVALID_MODE'};
    const {mode,action} = input;
    if (action==='READ') return reader.read(mode);
    const c = slot.controller;
    if (action==='EMERGENCY') c.emergency();
    else if (action==='STOP') c.stop();
    else if (action==='PAUSE') c.pause();
    else {
      tick();
      const snapshot = c.snapshot();
      if (input.boot!==boot || input.revision!==snapshot.revision ||
        input.profileRevision!==slot.profile.revision) return {error:'STALE'};
      const context = {expectedMode:mode,runId:slot.runId};
      try {
        switch(action) {
          case 'PROFILE':
            if (snapshot.state!=='STOPPED') return {error:'BLOCKED'};
            slot.profile = reviseRiskProfile(slot.profile,input.changes);
            break;
          case 'START':
            context.runId = randomUUID();
            c.start(context);
            slot.runId = context.runId;
            break;
          case 'RESUME': c.resume(context); break;
          case 'RESET': c.resetEmergency(context); break;
          default: return {error:'UNKNOWN_COMMAND'};
        }
      } catch { return {error:'BLOCKED'} }
    }
    return status();
  }
  return Object.freeze({status,handle,tick});
}
