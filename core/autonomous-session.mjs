// Round 009: internal DEMO session/consent policy, not a broker authentication client.
// Only a future trusted server adapter may call bindVerifiedDemo after official verification.
export const SESSION_SCHEMA='atlas.autonomous.session.v1';
export const MAX_SESSION_MS=8*60*60*1000;
const stamp=x=>Number.isSafeInteger(x)&&x>0;
const validId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,128}$/.test(x);
export function createDemoSessionPolicy({clock=Date.now}={}){
  if(typeof clock!=='function')throw TypeError('Invalid clock');
  let bound=null,grant=null,lastTime=0,fault=false,reason='not_bound',revision=0;
  function clear(why){bound=null;grant=null;reason=why;revision++;}
  function time(){
    const t=clock();
    if(fault)return null;
    if(!stamp(t)||t<lastTime){fault=true;clear('clock_fault');return null;}
    lastTime=t;
    if(bound&&t>=bound.expiresAt)clear('session_expired');
    else if(grant&&t>=grant.expiresAt){grant=null;reason='consent_expired';revision++;}
    return t;
  }
  function bindVerifiedDemo(input){
    const t=time();if(t===null)return false;
    // Every bind attempt invalidates prior consent, including a rejected replacement.
    clear('binding_rejected');
    if(!input||input.accountType!=='demo'||input.currency!=='USD'||
       typeof input.accountId!=='string'||!/^DOT[0-9]{1,32}$/.test(input.accountId)||
       !validId(input.sessionId)||!stamp(input.expiresAt)||input.expiresAt<=t||
       input.expiresAt-t>MAX_SESSION_MS)return false;
    bound={accountId:input.accountId,sessionId:input.sessionId,expiresAt:input.expiresAt};
    reason='consent_required';return true;
  }
  function grantConsent(input){
    const t=time();if(t===null)return false;
    grant=null;revision++;
    if(!bound||!input||input.explicitConsent!==true||input.sessionId!==bound.sessionId||
       !stamp(input.expiresAt)||input.expiresAt<=t||input.expiresAt>bound.expiresAt){
      reason=bound?'consent_rejected':reason;return false;
    }
    grant={expiresAt:input.expiresAt};reason='consent_valid';return true;
  }
  function revoke(){time();if(!fault){grant=null;reason=bound?'consent_revoked':reason;revision++;}}
  function disconnect(){time();if(!fault)clear('disconnected');}
  function snapshot(){
    const t=time();
    return {schema:SESSION_SCHEMA,mode:'demo_policy_only',execution:'disabled',
      state:fault?'BLOCKED':grant?'CONSENT_VALID':bound?'CONSENT_REQUIRED':'UNBOUND',
      reason,checkedAt:t,revision,sessionExpiresAt:bound?.expiresAt??null,
      consentExpiresAt:grant?.expiresAt??null,consentValid:grant!==null};
  }
  return Object.freeze({bindVerifiedDemo,grantConsent,revoke,disconnect,snapshot});
}
