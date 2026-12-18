// Options API v1. No browser secrets, arbitrary URLs or caller-defined frames.
const base = 'https://api.derivws.com/trading/v1/options/accounts';
const modes = ['DEMO','REAL'];
const actions = new Set(['buy','sell','deposit','withdrawal','adjustment']);
function requireValid(ok) { if (!ok) throw Error('INVALID_RESPONSE') }

function statement(data) {
  const rows = data?.transactions, seen = new Set();
  requireValid(Array.isArray(rows) && rows.length <= 25 && rows.length === data.count);
  return rows.map(row => {
    const {transaction_id:id,transaction_time:time,action_type:action,amount,balance_after:after} = row;
    requireValid(Number.isSafeInteger(id) && id > 0 && !seen.has(id) &&
      Number.isSafeInteger(time) && time > 0 && time <= 8640000000000 &&
      actions.has(action) && Number.isFinite(amount) && Number.isFinite(after));
    seen.add(id);
    return {time,action,amount,after};
  });
}

function querySocket(Socket, url, account, signal) {
  return new Promise((resolve,reject) => {
    signal.throwIfAborted();
    const socket = new Socket(url);
    let done = false, balance;
    function finish(value) {
      if (done) return;
      done = true;
      signal.removeEventListener('abort',fail);
      try { socket.close() } catch {}
      if (value) resolve(value);
      else reject(Error('SOCKET_FAILED'));
    }
    const fail = () => finish(null);
    signal.addEventListener('abort',fail,{once:true});
    socket.onerror = socket.onclose = fail;
    socket.onopen = () => {
      if (!done) try { socket.send(JSON.stringify({balance:1,req_id:1})) } catch { fail() }
    };
    socket.onmessage = ({data}) => {
      if (done) return;
      try {
        requireValid(typeof data === 'string' && data.length < 262144);
        const msg = JSON.parse(data);
        requireValid(!msg.error);
        if (balance === undefined) {
          requireValid(msg.req_id === 1 && msg.msg_type === 'balance');
          const b = msg.balance;
          requireValid(b.loginid === account.account_id && b.currency === account.currency &&
            Number.isFinite(b.balance) && b.balance >= 0);
          balance = b.balance;
          socket.send(JSON.stringify({statement:1,limit:25,req_id:2}));
        } else {
          requireValid(msg.req_id === 2 && msg.msg_type === 'statement');
          finish({balance,currency:account.currency,transactions:statement(msg.statement),
            balanceChanged:account.balance !== balance});
        }
      } catch { fail() }
    };
  });
}

export function createDerivReader(env,{request=fetch,Socket=WebSocket,now=Date.now,timeout=12000}={}) {
  const app = env.ATLAS_DERIV_APP_ID;
  const slots = modes.map(mode => ({
    mode,id:env['ATLAS_DERIV_'+mode+'_ACCOUNT_ID'],token:env['ATLAS_DERIV_'+mode+'_TOKEN'],
    next:0,active:null
  }));
  let closed = false;
  function configured(slot) {
    return !!slot && [app,slot.token,slot.id].every(v=>typeof v==='string') &&
      /^[A-Za-z0-9_-]{1,128}$/.test(app) && /^[A-Z]{2,4}[0-9]{1,10}$/.test(slot.id) &&
      /^[!-~]{1,4096}$/.test(slot.token) &&
      !slots.some(other=>other!==slot && (other.id===slot.id || other.token===slot.token));
  }
  async function read(mode) {
    const slot = slots.find(x=>x.mode===mode);
    if (closed || !configured(slot)) return {error:'UNAVAILABLE'};
    if (slot.active || now()<slot.next) return {error:'LIMITED'};
    const controller = slot.active = new AbortController();
    const signal = controller.signal;
    const timer = setTimeout(()=>controller.abort(),timeout);
    const headers = {Authorization:'Bearer '+slot.token,'Deriv-App-ID':app};
    async function rest(path,method) {
      const response = await request(base+path,{headers,method,signal,redirect:'error',cache:'no-store'});
      requireValid(response.ok);
      const body = await response.json();
      signal.throwIfAborted();
      requireValid(!body.errors);
      return body.data;
    }
    try {
      const accounts = await rest('','GET');
      const matches = accounts.filter(a=>a.account_id===slot.id);
      const a = matches[0];
      requireValid(matches.length===1 && a.status==='active' && a.account_type===mode.toLowerCase() &&
        /^[A-Z0-9]{2,20}$/.test(a.currency) && typeof a.currency==='string' && Number.isFinite(a.balance));
      const otp = await rest('/'+slot.id+'/otp','POST');
      const url = new URL(otp.url);
      requireValid(url.origin==='wss://api.derivws.com' && !url.username && !url.password && !url.hash &&
        url.pathname==='/trading/v1/options/ws/'+a.account_type &&
        [...url.searchParams].length===1 && url.searchParams.get('otp'));
      const result = await querySocket(Socket,url.href,a,signal);
      return {mode,checkedAt:now(),...result};
    } catch {
      return {error:signal.aborted?'INTERRUPTED':'UNVERIFIED'};
    } finally {
      clearTimeout(timer);
      slot.active = null;
      slot.next = now()+15000;
    }
  }
  return Object.freeze({read,configured:mode=>!closed && configured(slots.find(s=>s.mode===mode)),
    close(){ closed=true; for(const s of slots) s.active?.abort() }});
}
